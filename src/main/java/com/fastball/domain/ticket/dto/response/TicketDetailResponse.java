package com.fastball.domain.ticket.dto.response;

import com.fastball.domain.ticket.entity.Ticket;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
@AllArgsConstructor
@Schema(description = "티켓 상세 응답 DTO")
public class TicketDetailResponse {

    @Schema(description = "티켓 ID", example = "100")
    private Long ticketId;

    @Schema(description = "티켓 번호", example = "TKT-8F3A1C2D")
    private String tickeNumber;

    @Schema(description = "티켓 상태", example = "ISSUED", allowableValues = {"ISSUED", "CANCELLED"})
    private String ticketStatus;

    @Schema(description = "예약(Booking) ID", example = "55")
    private Long bookingId;

    @Schema(description = "예약 상태(BookingStatus)", example = "PAID", allowableValues = {"HOLDING","PAID","CANCELLED","EXPIRED","FAILED"})
    private String bookingStatus;

    @Schema(description = "총 결제 금액(예약 기준)", example = "30000")
    private int totalPrice;

    @Schema(description = "경기 ID", example = "12")
    private Long gameId;

    @Schema(description = "경기 일시", example = "2026-03-28T18:30:00")
    private LocalDateTime gameDateTime;

    @Schema(description = "구장명", example = "잠실 야구장")
    private String stadiumName;

    @Schema(description = "홈 팀명", example = "LG 트윈스")
    private String homeTeamName;

    @Schema(description = "원정 팀명", example = "KT 위즈")
    private String awayTeamName;

    @Schema(description = "좌석 구역", example = "1루 응원석")
    private String zone;

    @Schema(description = "좌석 행", example = "A")
    private String seatRow;

    @Schema(description = "좌석 번호", example = "12")
    private int seatNumber;

    @Schema(description = "좌석 등급", example = "BLUE")
    private String grade;

    @Schema(description = "좌석 가격", example = "15000")
    private int seatPrice;

    @Schema(description = "예매자 이름", example = "홍길동")
    private String memberName;

    @Schema(description = "예매자 이메일", example = "test@example.com")
    private String memberEmail;

    @Schema(description = "취소 가능 여부", example = "true")
    private boolean cancelable;

    @Schema(description = "취소 불가 사유(취소 가능하면 null)", example = "이미 경기가 시작되어 취소할 수 없습니다.")
    private String notCancelableReason;

    public static TicketDetailResponse from(Ticket ticket, boolean cancelable, String notCancelableReason) {
        return TicketDetailResponse.builder()
                .ticketId(ticket.getId())
                .tickeNumber(ticket.getTicketNumber())
                .ticketStatus(ticket.getStatus().name())
                .bookingId(ticket.getBooking().getId())
                .bookingStatus(ticket.getBooking().getStatus().name())
                .totalPrice(ticket.getBooking().getTotalPrice())
                .gameId(ticket.getBooking().getGame().getId())
                .gameDateTime(ticket.getBooking().getGame().getGameDateTime())
                .stadiumName(ticket.getBooking().getGame().getStadium().getName())
                .homeTeamName(ticket.getBooking().getGame().getHomeTeam().getName())
                .awayTeamName(ticket.getBooking().getGame().getAwayTeam().getName())
                .zone(ticket.getGameSeat().getZone())
                .seatRow(ticket.getGameSeat().getSeatRow())
                .seatNumber(ticket.getGameSeat().getSeatNumber())
                .grade(ticket.getGameSeat().getGrade())
                .seatPrice(ticket.getGameSeat().getPrice())
                .memberName(ticket.getBooking().getMember().getName())
                .memberEmail(ticket.getBooking().getMember().getEmail())
                .cancelable(cancelable)
                .notCancelableReason(notCancelableReason)
                .build();
    }
}

