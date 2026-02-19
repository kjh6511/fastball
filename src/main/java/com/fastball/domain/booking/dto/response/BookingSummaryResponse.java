package com.fastball.domain.booking.dto.response;

import com.fastball.domain.booking.entity.GameSeat;
import com.fastball.domain.booking.entity.Booking;
import com.fastball.domain.member.entity.Member;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@AllArgsConstructor
@Schema(description = "결제 요약 정보")
public class BookingSummaryResponse {

    private Long bookingId;
    private String stadiumName;
    private LocalDateTime gameDateTime;
    private String homeTeamName;
    private String awayTeamName;

    private List<String> seats; // "1루 A-1" 형식
    private int totalPrice;

    private String memberName;
    private String memberEmail;

    public static BookingSummaryResponse from(BookingAggregate aggregate) {
        Booking booking = aggregate.getBooking();
        Member member = booking.getMember();

        List<String> seatNames = aggregate.getBookingSeats().stream()
                .map(bs -> {
                    GameSeat seat = bs.getGameSeat();
                    return seat.getZone() + " " + seat.getSeatRow() + "-" + seat.getSeatNumber();
                })
                .toList();

        return new BookingSummaryResponse(
                booking.getId(),
                booking.getGame().getStadium().getName(),
                booking.getGame().getGameDateTime(),
                booking.getGame().getHomeTeam().getName(),
                booking.getGame().getAwayTeam().getName(),
                seatNames,
                aggregate.getTotalPrice(),
                member.getName(),
                member.getEmail()
        );
    }
}
