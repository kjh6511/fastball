package com.fastball.domain.ticket.entity;

import com.fastball.domain.booking.entity.Booking;
import com.fastball.domain.booking.entity.GameSeat;
import com.fastball.domain.ticket.entity.enums.TicketStatus;
import com.fastball.global.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@Schema(description = "발권된 티켓 엔티티")
@Table(
        name = "ticket",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_ticket_ticketNumber", columnNames = {"ticket_number"})
        }
)
public class Ticket extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "티켓 ID", example = "5000")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    @Schema(description = "예약(결제 단위)")
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "game_seat_id", nullable = false)
    @Schema(description = "발권된 좌석")
    private GameSeat gameSeat;

    @Column(name = "ticket_number", nullable = false, unique = true)
    @Schema(description = "티켓 번호", example = "TKT-AB12CD34")
    private String ticketNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Schema(description = "티켓 상태", example = "ISSUED")
    private TicketStatus status;

    public static Ticket create(Booking booking, GameSeat gameSeat) {
        return Ticket.builder()
                .ticketNumber(generateTicketNumber())
                .booking(booking)
                .gameSeat(gameSeat)
                .status(TicketStatus.ISSUED) // TicketStatus 없으면 이 줄 제거
                .build();
    }

    private static String generateTicketNumber() {
        return "TKT-" + java.util.UUID.randomUUID().toString().replace("-", "")
                .substring(0, 10).toUpperCase();
    }

    public void cancel() {
        if (this.status == TicketStatus.CANCELLED) {
            throw new IllegalStateException("이미 취소된 티켓입니다.");
        }
        if (this.status == TicketStatus.USED) {
            throw new IllegalStateException("사용된 티켓은 취소할 수 없습니다.");
        }
        this.status = TicketStatus.CANCELLED;
    }

    public void use() {
        if (this.status == TicketStatus.CANCELLED) {
            throw new IllegalStateException("취소된 티켓은 사용할 수 없습니다.");
        }
        if (this.status == TicketStatus.USED) {
            throw new IllegalStateException("이미 사용 처리된 티켓입니다.");
        }
        this.status = TicketStatus.USED;
    }
}

