package com.fastball.domain.booking.entity;

import com.fastball.global.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@Schema(description = "예약에 포함된 좌석 매핑 엔티티")
@Table(name = "booking_seat", uniqueConstraints = {
                @UniqueConstraint(name = "uk_booking_seat_booking_gameSeat", columnNames = {"booking_id", "game_seat_id"})})
public class BookingSeat extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(description = "매핑 ID", example = "1000")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    @Schema(description = "예약")
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "game_seat_id", nullable = false)
    @Schema(description = "예매 좌석(GameSeat)")
    private GameSeat gameSeat;

    public static BookingSeat create(Booking booking, GameSeat gameSeat) {
        return BookingSeat.builder()
                .booking(booking)
                .gameSeat(gameSeat)
                .build();
    }
}

