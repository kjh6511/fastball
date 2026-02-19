package com.fastball.domain.booking.repository;

import com.fastball.domain.booking.entity.GameSeat;
import com.fastball.domain.booking.entity.enums.SeatStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface GameSeatRepository extends JpaRepository<GameSeat, Long> {

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        update GameSeat gs
           set gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.PENDING,
               gs.holdingBookingId = :bookingId
         where gs.id = :seatId
           and gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.AVAILABLE
           and gs.holdingBookingId is null
    """)
    int holdAtomically(
            @Param("seatId") Long seatId,
            @Param("bookingId") Long bookingId
    );

    // 예약 취소/만료 시 원자적 해제
    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        update GameSeat gs
           set gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.AVAILABLE,
               gs.holdingBookingId = null
         where gs.id = :seatId
           and gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.PENDING
           and gs.holdingBookingId = :bookingId
    """)
    int releaseHoldAtomically(
            @Param("seatId") Long seatId,
            @Param("bookingId") Long bookingId
    );

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        update GameSeat gs
           set gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.SOLD,
               gs.holdingBookingId = null
         where gs.id = :seatId
           and gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.PENDING
           and gs.holdingBookingId = :bookingId
    """)
    int markSoldAtomically(@Param("seatId") Long seatId, @Param("bookingId") Long bookingId);

    @Query("""
        select
            gs.game.id as gameId,
            count(gs.id) as totalSeats,
            sum(case when gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.SOLD then 1L else 0L end) as soldSeats,
            sum(case when gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.AVAILABLE then 1L else 0L end) as availableSeats
        from GameSeat gs
        where gs.game.id in :gameIds
        group by gs.game.id
    """)
    List<GameSeatStats> findStatsByGameIds(@Param("gameIds") List<Long> gameIds);

    @Query("""
        select gs
        from GameSeat gs
        where gs.game.id = :gameId
          and gs.zone = :zone
          and gs.status = com.fastball.domain.booking.entity.enums.SeatStatus.AVAILABLE
          and gs.holdingBookingId is null
        order by gs.seatRow asc, gs.seatNumber asc
    """)
    List<GameSeat> findAvailableSeatsForAutoAssign(
            @Param("gameId") Long gameId,
            @Param("zone") String zone
    );
}
