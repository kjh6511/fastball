package com.fastball.domain.booking.service;

import com.fastball.domain.booking.dto.response.QueueStatusResponse;
import com.fastball.domain.booking.entity.enums.QueueMode;
import com.fastball.domain.booking.repository.GameSeatRepository;
import com.fastball.domain.booking.repository.GameSeatStats;
import com.fastball.domain.game.entity.Game;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.game.repository.GameRepository;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
@Slf4j
public class QueueService {

    @Qualifier("stringRedisTemplate")
    private final RedisTemplate<String, String> redisTemplate;
    private final GameRepository gameRepository;
    private final GameSeatRepository gameSeatRepository;
    private static final int ACTIVE_TTL_MINUTES = 10;
    private static final String POLICY_MODE_KEY = "queue:policy:mode";
    private static final String POLICY_THRESHOLD_KEY = "queue:policy:threshold";
    private static final String POLICY_BATCH_SIZE_KEY = "queue:policy:batch-size";
    private static final ZoneId KST = ZoneId.of("Asia/Seoul");
    private static final DateTimeFormatter DATE_KEY_FORMAT = DateTimeFormatter.BASIC_ISO_DATE;

    @Value("${queue.policy.mode:AUTO}")
    private String defaultMode;

    @Value("${queue.policy.threshold:50}")
    private int defaultThreshold;

    @Value("${queue.policy.batch-size:10}")
    private int defaultBatchSize;

    private String waitingKey(Long gameId) {
        return "queue:waiting:game:" + gameId;
    }

    private String activeSetKey(Long gameId) {
        return "queue:active:game:" + gameId;
    }

    private String activeTtlKey(Long gameId, Long memberId) {
        return "queue:active:ttl:game:" + gameId + ":member:" + memberId;
    }

    private String allowedPerMinuteKey(Long gameId) {
        return "queue:metrics:allowed:game:" + gameId + ":1m";
    }

    private String activatedDailyKey() {
        return "queue:metrics:activated:daily:" + LocalDate.now(KST).format(DATE_KEY_FORMAT);
    }

    private String allowedDailyKey() {
        return "queue:metrics:allowed:daily:" + LocalDate.now(KST).format(DATE_KEY_FORMAT);
    }

    // 대기열 입장 (이미 있으면 그대로)
    @Transactional
    public QueueStatusResponse enterQueue(Long gameId, Long memberId) {
        // 이미 active면 active 반환
        if (isActive(gameId, memberId)) {
            long waitingCount = getWaitingCount(gameId);
            return QueueStatusResponse.active(waitingCount);
        }

        // 대기열 비활성 상태면 바로 입장 허용(자동/강제 OFF 정책 반영)
        if (!isQueueRequired(gameId)) {
            grantActive(gameId, memberId);
            return QueueStatusResponse.active(getWaitingCount(gameId));
        }

        String member = memberId.toString();
        String waitingKey = waitingKey(gameId);

        // ZSET에 없으면 추가 (score: 현재시간)
        Double score = redisTemplate.opsForZSet().score(waitingKey, member);
        if (score == null) {
            redisTemplate.opsForZSet().add(waitingKey, member, System.currentTimeMillis());
        }

        return getStatus(gameId, memberId);
    }

    // 대기열 상태 조회
    public QueueStatusResponse getStatus(Long gameId, Long memberId) {
        long waitingCount = getWaitingCount(gameId);

        // 대기열 비활성 상태여도 enter/status를 통해 active 표식을 발급해야 예매 API 진입 가능
        if (!isQueueRequired(gameId)) {
            if (!isActive(gameId, memberId)) {
                grantActive(gameId, memberId);
            }
            return QueueStatusResponse.active(waitingCount);
        }

        if (isActive(gameId, memberId)) {
            return QueueStatusResponse.active(waitingCount);
        }

        Long rank = redisTemplate.opsForZSet().rank(waitingKey(gameId), memberId.toString());
        if (rank == null) {
            // 대기열에도 없고 active도 아님
            return QueueStatusResponse.waiting(0, waitingCount);
        }

        // rank는 0부터라 +1
        return QueueStatusResponse.waiting(rank + 1, waitingCount);
    }

    // 예매(hold) 호출 가능 여부
    public boolean canEnterBooking(Long gameId, Long memberId) {
        // 직링크 우회를 막기 위해 항상 active 표식 존재를 기준으로 검증
        return isActive(gameId, memberId);
    }

    // 대기열/active 모두에서 제거 (예매 완료/이탈 시)
    @Transactional
    public void leaveQueue(Long gameId, Long memberId) {
        String member = memberId.toString();
        redisTemplate.opsForZSet().remove(waitingKey(gameId), member);
        redisTemplate.opsForSet().remove(activeSetKey(gameId), member);
        redisTemplate.delete(activeTtlKey(gameId, memberId));
    }

    //active키 부여
    private boolean isActive(Long gameId, Long memberId) {
        String ttlKey = activeTtlKey(gameId, memberId);
        return Boolean.TRUE.equals(redisTemplate.hasKey(ttlKey));
    }

    //순서 확인
    private long getWaitingCount(Long gameId) {
        Long size = redisTemplate.opsForZSet().size(waitingKey(gameId));
        return size == null ? 0L : size;
    }

    //스케줄러가 호출: 대기열 상위 N명을 active로 전환
    @Transactional
    public int allowNextUsers(Long gameId, int batchSize) {
        if (!isQueueRequired(gameId)) {
            return 0;
        }

        String waitingKey = waitingKey(gameId);

        Set<String> users = redisTemplate.opsForZSet().range(waitingKey, 0, batchSize - 1);
        if (users == null || users.isEmpty()) return 0;

        for (String member : users) {
            grantActive(gameId, Long.valueOf(member));
        }

        // 대기열에서 제거
        redisTemplate.opsForZSet().remove(waitingKey, users.toArray());
        //경기별 최근 1부 입장 허용 수 집계
        incrementWithTtl(allowedPerMinuteKey(gameId), users.size(), 60, TimeUnit.SECONDS);
        //일일 누적수 집계
        incrementWithTtl(allowedDailyKey(), users.size(), 8, TimeUnit.DAYS);
        return users.size();
    }

    // Booking 진입 가드
    public void validateActiveOrThrow(Long gameId, Long memberId) {
        if (!canEnterBooking(gameId, memberId)) {
            throw new BusinessException(ErrorCode.QUEUE_NOT_ACTIVE, "아직 입장 순서가 아닙니다.");
        }
    }

    // 대기열 정책(모드/임계치)을 조회한다.
    public QueueMode getQueueMode() {
        String mode = redisTemplate.opsForValue().get(POLICY_MODE_KEY);
        if (mode == null || mode.isBlank()) {
            return parseMode(defaultMode);
        }
        return parseMode(mode);
    }

    // 대기열 정책 임계치를 조회한다.
    public int getQueueThreshold() {
        String threshold = redisTemplate.opsForValue().get(POLICY_THRESHOLD_KEY);
        if (threshold == null || threshold.isBlank()) {
            return defaultThreshold;
        }
        try {
            return Math.max(1, Integer.parseInt(threshold));
        } catch (NumberFormatException e) {
            return defaultThreshold;
        }
    }

    // 대기열 정책(모드/임계치)을 갱신한다.
    @Transactional
    public void updatePolicy(QueueMode mode, Integer threshold, Integer batchSize) {
        if (mode == null) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "대기열 모드는 필수입니다.");
        }
        if (threshold == null || threshold < 1) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "임계치는 1 이상이어야 합니다.");
        }
        if (batchSize == null || batchSize < 1) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "입장 처리 인원은 1 이상이어야 합니다.");
        }

        redisTemplate.opsForValue().set(POLICY_MODE_KEY, mode.name());
        redisTemplate.opsForValue().set(POLICY_THRESHOLD_KEY, String.valueOf(threshold));
        redisTemplate.opsForValue().set(POLICY_BATCH_SIZE_KEY, String.valueOf(batchSize));
    }

    // 스케줄러 1회 입장 처리 인원을 조회한다.
    public int getBatchSize() {
        String batchSize = redisTemplate.opsForValue().get(POLICY_BATCH_SIZE_KEY);
        if (batchSize == null || batchSize.isBlank()) {
            return defaultBatchSize;
        }
        try {
            return Math.max(1, Integer.parseInt(batchSize));
        } catch (NumberFormatException e) {
            return defaultBatchSize;
        }
    }

    // 모니터링 대상 경기 ID 목록(예매중 경기)을 조회한다.
    public List<Long> getMonitoringGameIds() {
        return gameRepository.findGameIdsByStatus(GameStatus.PROCEEDING);
    }

    // 모니터링 대상 경기의 표시 정보를 조회한다.
    public Map<Long, QueueGameInfo> getGameInfoMap(List<Long> gameIds) {
        Map<Long, QueueGameInfo> result = new HashMap<>();
        if (gameIds == null || gameIds.isEmpty()) {
            return result;
        }

        List<Game> games = gameRepository.findAllById(gameIds);
        for (Game game : games) {
            String matchName = game.getAwayTeam().getName() + " vs " + game.getHomeTeam().getName();
            result.put(game.getId(), new QueueGameInfo(game.getGameDateTime(), matchName));
        }
        return result;
    }

    // 모니터링 대상 경기의 좌석 통계를 조회한다.
    public Map<Long, QueueSeatStats> getSeatStatsMap(List<Long> gameIds) {
        Map<Long, QueueSeatStats> result = new HashMap<>();
        if (gameIds == null || gameIds.isEmpty()) {
            return result;
        }

        List<GameSeatStats> stats = gameSeatRepository.findStatsByGameIds(gameIds);
        for (GameSeatStats stat : stats) {
            long total = safe(stat.getTotalSeats());
            long sold = safe(stat.getSoldSeats());
            long available = safe(stat.getAvailableSeats());
            long pending = Math.max(0L, total - sold - available);
            result.put(stat.getGameId(), new QueueSeatStats(total, sold, pending, available));
        }

        for (Long gameId : gameIds) {
            result.putIfAbsent(gameId, new QueueSeatStats(0L, 0L, 0L, 0L));
        }
        return result;
    }

    // 해당 경기의 현재 대기열 적용 여부를 조회
    public boolean isQueueRequired(Long gameId) {
        QueueMode mode = getQueueMode();
        if (mode == QueueMode.FORCE_ON) {
            return true;
        }
        if (mode == QueueMode.FORCE_OFF) {
            return false;
        }
        long currentLoad = getWaitingCount(gameId) + getActiveCount(gameId);
        return currentLoad >= getQueueThreshold();
    }

    // 해당 경기의 대기열 인원 수를 조회
    public long getWaitingCountForAdmin(Long gameId) {
        return getWaitingCount(gameId);
    }

    // 해당 경기의 active 인원 수를 조회
    public long getActiveCountForAdmin(Long gameId) {
        return getActiveCount(gameId);
    }

    // 해당 경기의 최근 1분간 입장 허용 수를 조회
    public long getAllowedPerMinute(Long gameId) {
        String value = redisTemplate.opsForValue().get(allowedPerMinuteKey(gameId));
        if (value == null || value.isBlank()) {
            return 0L;
        }
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException e) {
            return 0L;
        }
    }

    // 오늘 전체 입장(활성 전환) 누적 수를 조
    public long getTodayActivatedCount() {
        return parseLongValue(redisTemplate.opsForValue().get(activatedDailyKey()));
    }

    // 오늘 대기열 배치 입장 허용 누적 수를 조회
    public long getTodayAllowedCount() {
        return parseLongValue(redisTemplate.opsForValue().get(allowedDailyKey()));
    }

    //대기열 모드 설정
    private QueueMode parseMode(String mode) {
        if (mode == null || mode.isBlank()) {
            return QueueMode.AUTO;
        }
        try {
            return QueueMode.valueOf(mode.toUpperCase());
        } catch (Exception e) {
            return QueueMode.AUTO;
        }
    }

    //모니터링 데이터 집계
    private void grantActive(Long gameId, Long memberId) {
        String member = memberId.toString();
        redisTemplate.opsForValue().set(activeTtlKey(gameId, memberId), "true", ACTIVE_TTL_MINUTES, TimeUnit.MINUTES);
        redisTemplate.opsForSet().add(activeSetKey(gameId), member);
        //일일누적 active 발급 수 집계
        incrementWithTtl(activatedDailyKey(), 1L, 8, TimeUnit.DAYS);
    }

    //active 개수 확인
    private long getActiveCount(Long gameId) {
        cleanupActiveSet(gameId);
        Long size = redisTemplate.opsForSet().size(activeSetKey(gameId));
        return size == null ? 0L : size;
    }

    //만료키 정리
    private void cleanupActiveSet(Long gameId) {
        Set<String> members = redisTemplate.opsForSet().members(activeSetKey(gameId));
        if (members == null || members.isEmpty()) {
            return;
        }

        List<String> expiredMembers = new ArrayList<>();
        for (String member : members) {
            String ttlKey = "queue:active:ttl:game:" + gameId + ":member:" + member;
            if (!Boolean.TRUE.equals(redisTemplate.hasKey(ttlKey))) {
                expiredMembers.add(member);
            }
        }
        if (!expiredMembers.isEmpty()) {
            redisTemplate.opsForSet().remove(activeSetKey(gameId), expiredMembers.toArray());
        }
    }

    /**
     * Redis 드라이버/버전 호환 이슈로 pExpire가 실패할 수 있어,
     * 먼저 TTL 포함 초기값을 만들고 INCR만 수행한다.
     */
    private void incrementWithTtl(String key, long amount, long ttl, TimeUnit unit) {
        redisTemplate.opsForValue().setIfAbsent(key, "0", ttl, unit);
        redisTemplate.opsForValue().increment(key, amount);
    }

    private long parseLongValue(String value) {
        if (value == null || value.isBlank()) {
            return 0L;
        }
        try {
            return Long.parseLong(value);
        } catch (NumberFormatException e) {
            return 0L;
        }
    }

    private long safe(Long value) {
        return value == null ? 0L : value;
    }

    public record QueueGameInfo(
            LocalDateTime gameDateTime,
            String matchName
    ) {}

    public record QueueSeatStats(
            long totalSeats,
            long soldSeats,
            long pendingSeats,
            long availableSeats
    ) {}
}
