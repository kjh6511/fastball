package com.fastball.domain.ticket.repository;

import com.fastball.domain.ticket.entity.Ticket;
import com.fastball.domain.ticket.entity.enums.TicketStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface TicketRepository extends JpaRepository<Ticket,Long>, TicketRepositoryCustom {
    @Query("""
        select t
        from Ticket t
        join t.booking b
        join b.member m
        where m.id = :memberId
          and (
              (:isUpcoming = true and b.game.gameDateTime >= :now)
              or (:isUpcoming = false and b.game.gameDateTime < :now)
          )
    """)
    Page<Ticket> findMyTickets(@Param("memberId") Long memberId,
                               @Param("isUpcoming") boolean isUpcoming,
                               @Param("now") LocalDateTime now,
                               Pageable pageable);

    long countByBookingIdAndStatus(Long bookingId, TicketStatus status);

    // 경기 시작 시간이 지난 티켓들을 찾아 USED 처리할 때 사용
    List<Ticket> findAllByStatusAndBooking_Game_GameDateTimeBefore(
            TicketStatus status,
            LocalDateTime now
    );
}
