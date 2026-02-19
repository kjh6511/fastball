package com.fastball.domain.booking.infra;

import com.fastball.domain.game.service.GameService;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.redisson.api.RLock;
import org.redisson.api.RedissonClient;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Component
@RequiredArgsConstructor
public class SeatLockManager {
    //트랜잭션의 범위와 락의 범위를 분리하여 동시성 이슈를 안전하게 처리하고, 비즈니스 로직의 순수성을 유지
    private final RedissonClient redissonClient;
    private static final long WAIT_SECONDS = 3;   // 락 대기 시간
    private static final long LEASE_SECONDS = 10; // 락 자동 해제 시간(서버 장애 대비)

    //좌석 ID를 정렬해서 순서대로 락을 잡아 데드락을 방지
    public <T> T withSeatLocks(List<Long> seatIds, LockCallback<T> callback) {
        if (seatIds == null || seatIds.isEmpty()) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "좌석을 1개 이상 선택해야 합니다.");
        }

        List<Long> sorted = seatIds.stream()
                .distinct()
                .sorted(Comparator.naturalOrder())
                .toList();

        List<RLock> locks = new ArrayList<>();
        try {
            // 순서대로 락 획득
            for (Long seatId : sorted) {
                RLock lock = redissonClient.getLock("lock:gameSeat:" + seatId);
                boolean ok = lock.tryLock(WAIT_SECONDS, LEASE_SECONDS, TimeUnit.SECONDS);
                if (!ok) {
                    throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "좌석 선점 요청이 많습니다. 잠시 후 다시 시도해주세요.");
                }
                locks.add(lock);
            }

            return callback.doInLock();

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new BusinessException(ErrorCode.INTERNAL_SERVER_ERROR, "락 처리 중 오류가 발생했습니다.");
        } finally {
            // 역순으로 해제(관례)
            for (int i = locks.size() - 1; i >= 0; i--) {
                RLock lock = locks.get(i);
                if (lock.isHeldByCurrentThread()) {
                    lock.unlock();
                }
            }
        }
    }

    @FunctionalInterface
    public interface LockCallback<T> {
        T doInLock();
    }
}
