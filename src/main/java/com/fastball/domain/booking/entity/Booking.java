package com.fastball.domain.booking.entity;

import com.fastball.domain.booking.entity.enums.BookingStatus;
import com.fastball.domain.game.entity.Game;
import com.fastball.domain.member.entity.Member;
import com.fastball.global.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
@Schema(description = "예약/결제 단위(1~4좌석 묶음) 엔티티")
public class Booking extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    private Member member;

    @ManyToOne(fetch = FetchType.LAZY)
    private Game game;

    @Enumerated(EnumType.STRING)
    private BookingStatus status;

    private int totalPrice;

    public static Booking create(Member member, Game game) {
        Booking booking = new Booking();
        booking.member = member;
        booking.game = game;
        booking.status = BookingStatus.HOLDING;
        booking.totalPrice = 0;
        return booking;
    }

    /** 결제 완료 */
    public void markPaid(int totalPrice) {
        this.status = BookingStatus.PAID;
        this.totalPrice = totalPrice;
    }

    /** 사용자 또는 관리자 취소 */
    public void markCancelled() {
        this.status = BookingStatus.CANCELLED;
    }

    public void subtractPrice(int amount) {
        this.totalPrice = Math.max(0, this.totalPrice - amount);
    }

    public void cancelIfNoIssuedTickets(boolean noIssuedLeft) {
        if (noIssuedLeft) {
            this.status = BookingStatus.CANCELLED;
        }
    }

    /** 선점 만료 (TTL) */
    public void markExpired() {
        this.status = BookingStatus.EXPIRED;
    }

    /** 결제 실패 */
    public void markFailed() {
        this.status = BookingStatus.FAILED;
    }
}

