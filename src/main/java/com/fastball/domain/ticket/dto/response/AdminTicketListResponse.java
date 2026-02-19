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
@Schema(description = "관리자 티켓 목록 응답 DTO")
public class AdminTicketListResponse {

    @Schema(description = "티켓 ID", example = "1001")
    private Long ticketId;

    @Schema(description = "티켓 번호", example = "TKT-AB12CD34EF")
    private String ticketNumber;

    @Schema(description = "티켓 상태", example = "ISSUED")
    private String status;

    @Schema(description = "경기 일시", example = "2026-03-28T18:30:00")
    private LocalDateTime gameDateTime;

    @Schema(description = "홈팀", example = "LG 트윈스")
    private String homeTeamName;

    @Schema(description = "원정팀", example = "KT 위즈")
    private String awayTeamName;

    @Schema(description = "예매자 ID", example = "25")
    private Long memberId;

    @Schema(description = "예매자 로그인 ID", example = "user01")
    private String memberLoginId;

    @Schema(description = "예매(발권) 생성일시", example = "2026-03-01T14:20:10")
    private LocalDateTime createdAt;

    public static AdminTicketListResponse from(Ticket ticket) {
        return AdminTicketListResponse.builder()
                .ticketId(ticket.getId())
                .ticketNumber(ticket.getTicketNumber())
                .status(ticket.getStatus().name())
                .gameDateTime(ticket.getBooking().getGame().getGameDateTime())
                .homeTeamName(ticket.getBooking().getGame().getHomeTeam().getName())
                .awayTeamName(ticket.getBooking().getGame().getAwayTeam().getName())
                .memberId(ticket.getBooking().getMember().getId())
                .memberLoginId(ticket.getBooking().getMember().getLoginId())
                .createdAt(ticket.getCreatedAt())
                .build();
    }
}
