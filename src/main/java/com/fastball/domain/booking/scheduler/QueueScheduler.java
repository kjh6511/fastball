package com.fastball.domain.booking.scheduler;

import com.fastball.domain.booking.service.QueueService;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.game.repository.GameRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class QueueScheduler {
    private final QueueService queueService;
    private final GameRepository gameRepository;

    // 예매중(PROCEEDING)인 경기들의 대기열에서 일정 수(batch)를 입장 처리
    @Scheduled(fixedDelay = 1000)
    public void allowUsersForProceedingGames() {
        int batchSize = queueService.getBatchSize();
        List<Long> gameIds = gameRepository.findGameIdsByStatus(GameStatus.PROCEEDING);
        if (gameIds.isEmpty()) return;

        for (Long gameId : gameIds) {
            int allowed = queueService.allowNextUsers(gameId, batchSize);
            if (allowed > 0) {
                log.info("[Queue] gameId={} allowed={}", gameId, allowed);
            }
        }
    }
}
