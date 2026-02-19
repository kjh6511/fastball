package com.fastball.domain.booking.entity;

import com.fastball.domain.booking.entity.enums.SeatStatus;
import com.fastball.domain.game.entity.Game;
import com.fastball.domain.member.entity.Member;
import com.fastball.global.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;

@Schema(description = "예매 좌석(경기별 재고) 엔티티")
@Entity
@Getter
@Setter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class GameSeat extends BaseEntity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "game_id")
    private Game game;

    @Schema(description = "구역", example = "1루 응원석")
    private String zone;

    @Schema(description = "좌석 행", example = "A")
    private String seatRow;

    @Schema(description = "좌석 번호", example = "1")
    private int seatNumber;

    @Schema(description = "좌석 등급", example = "BLUE")
    private String grade;

    @Schema(description = "좌석 가격(발권 시점 가격 보존)", example = "15000")
    private int price;

    @Enumerated(EnumType.STRING)
    @Schema(description = "좌석 상태", example = "AVAILABLE")
    private SeatStatus status;

    @Schema(description = "좌석을 선점한 예약 ID(선점 중일 때만 존재)", example = "100")
    private Long holdingBookingId;

    public void holdBy(Long bookingId) {
        this.status = SeatStatus.PENDING;
        this.holdingBookingId = bookingId;
    }

    public void makeAvailable() {
        this.status = SeatStatus.AVAILABLE;
        this.holdingBookingId = null;
    }

    public void markSold() {
        this.status = SeatStatus.SOLD;
        this.holdingBookingId = null; // 결제 완료 후 선점 정보는 해제
    }

    public void reopenAfterCancel() {
        if (this.status != SeatStatus.SOLD) {
            throw new IllegalStateException("판매 완료 좌석만 취소로 되돌릴 수 있습니다.");
        }
        this.status = SeatStatus.AVAILABLE;
        this.holdingBookingId = null;
    }
}

