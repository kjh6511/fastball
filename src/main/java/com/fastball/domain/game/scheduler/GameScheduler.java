package com.fastball.domain.game.scheduler;

import com.fastball.domain.game.entity.Game;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.game.repository.GameRepository;
import com.fastball.domain.booking.repository.GameSeatRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class GameScheduler {

    private final GameSeatRepository gameSeatRepository;
    private final GameRepository gameRepository;

    /**
     * 매일 14:00에 실행.
     * "오늘로부터 정확히 7일 뒤" 경기들을 예매 오픈(PROCEEDING)으로 전환합니다.
     *
     * 예: 2/9 14:00 실행 -> 2/16 (00:00~23:59) 경기들 오픈
     */
    @Scheduled(cron = "0 0 14 * * *", zone = "Asia/Seoul")
    @Transactional
    public void openGamesOneWeekBeforeAtTwoPm() {
        LocalDate targetDate = LocalDate.now().plusDays(7);

        LocalDateTime start = targetDate.atStartOfDay();
        LocalDateTime end = targetDate.atTime(LocalTime.MAX);

        List<Game> targets = gameRepository.findAllByStatusAndGameDateTimeBetween(
                GameStatus.BEFORE,
                start,
                end
        );

        if (targets.isEmpty()) {
            log.info("[GameOpen] no targets. targetDate={}", targetDate);
            return;
        }

        for (Game game : targets) {
            game.changeStatus(GameStatus.PROCEEDING);
        }

        log.info("[GameOpen] opened games. targetDate={}, count={}", targetDate, targets.size());
    }

    // 매일 오후 6시 30분에 경기 시작으로 인한 예매 마감(10분전 마감)
    // 초 분 시 일 월 요일
    @Scheduled(cron = "0 20 18 * * *")
    @Transactional
    public void closeGamesAtStartTime() {
        log.info("오후 6시 30분: 당일 경기 예매 마감 스케줄러 작동");

        // 오늘 날짜의 경기 중 아직 PROCEEDING인 게임들을 END로 변경
        int closedCount = gameRepository.updateGameStatusToEnd(
                LocalDateTime.now(),
                GameStatus.PROCEEDING,
                GameStatus.END
        );

        log.info("총 {}개의 경기가 예매 마감되었습니다.", closedCount);
    }
}
