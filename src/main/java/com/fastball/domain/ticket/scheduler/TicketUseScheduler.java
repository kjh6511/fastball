package com.fastball.domain.ticket.scheduler;

import com.fastball.domain.ticket.entity.Ticket;
import com.fastball.domain.ticket.entity.enums.TicketStatus;
import com.fastball.domain.ticket.repository.TicketRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class TicketUseScheduler {

    private final TicketRepository ticketRepository;

    /**
     * 매일 18:31에 실행
     * 경기 시작(18:30) 이후 티켓을 USED 처리
     */
    @Scheduled(cron = "0 31 18 * * *", zone = "Asia/Seoul")
    @Transactional
    public void markTicketsUsedAfterGameStart() {

        LocalDateTime now = LocalDateTime.now();

        List<Ticket> targets =
                ticketRepository.findAllByStatusAndBooking_Game_GameDateTimeBefore(
                        TicketStatus.ISSUED,
                        now
                );

        if (targets.isEmpty()) {
            log.info("[TicketUse] no tickets to update.");
            return;
        }

        for (Ticket ticket : targets) {
            ticket.use();
        }

        log.info("[TicketUse] updated tickets to USED. count={}", targets.size());
    }
}
