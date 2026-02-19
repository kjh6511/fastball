package com.fastball.domain.ticket.service;


import com.fastball.domain.admin.ticket.dto.AdminTicketSearchRequest;
import com.fastball.domain.booking.entity.Booking;
import com.fastball.domain.booking.entity.GameSeat;
import com.fastball.domain.booking.entity.enums.SeatStatus;
import com.fastball.domain.booking.infra.SeatLockManager;
import com.fastball.domain.booking.repository.BookingRepository;
import com.fastball.domain.booking.repository.BookingSeatRepository;
import com.fastball.domain.booking.repository.GameSeatRepository;
import com.fastball.domain.ticket.dto.request.MyTicketSearchRequest;
import com.fastball.domain.ticket.dto.response.AdminTicketListResponse;
import com.fastball.domain.ticket.dto.response.MyTicketResponse;
import com.fastball.domain.ticket.dto.response.TicketDetailResponse;
import com.fastball.domain.ticket.entity.Ticket;
import com.fastball.domain.ticket.entity.enums.TicketStatus;
import com.fastball.domain.ticket.repository.TicketRepository;
import com.fastball.global.common.dto.response.CommonPageResponse;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class TicketService {

    private final TicketRepository ticketRepository;
    private final BookingRepository bookingRepository;
    private final BookingSeatRepository bookingSeatRepository; // 전좌석 취소 여부 체크용(선택)
    private final GameSeatRepository gameSeatRepository;
    private final SeatLockManager seatLockManager;

    // 내 티켓 목록을 다중 조건으로 조회한다.
    @Transactional(readOnly = true)
    public CommonPageResponse<MyTicketResponse> getMyTickets(Long memberId, MyTicketSearchRequest condition) {
        Page<MyTicketResponse> page = ticketRepository.searchMyTickets(memberId, condition)
                .map(t -> MyTicketResponse.from(t, isCancelable(t)));
        return new CommonPageResponse<>(page);
    }

    // 관리자 티켓 목록을 조회한다.
    @Transactional(readOnly = true)
    public CommonPageResponse<AdminTicketListResponse> searchAdminTickets(AdminTicketSearchRequest condition) {
        Page<AdminTicketListResponse> page = ticketRepository.searchAdminTickets(condition)
                .map(AdminTicketListResponse::from);
        return new CommonPageResponse<>(page);
    }

    @Transactional(readOnly = true)
    public TicketDetailResponse getTicketDetail(Long ticketId, Long memberId) {
        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "티켓을 찾을 수 없습니다."));
        if (!ticket.getBooking().getMember().getId().equals(memberId)) {
            throw new BusinessException(ErrorCode.HANDLE_ACCESS_DENIED, "본인의 티켓만 조회할 수 있습니다.");
        }
        boolean cancelable = isCancelable(ticket);
        return TicketDetailResponse.from(ticket, cancelable, cancelable ? null : notCancelableReason(ticket));
    }

    @Transactional
    public void cancelTicket(Long ticketId, Long memberId) {

        Ticket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "티켓을 찾을 수 없습니다."));

        Booking booking = ticket.getBooking();

        // 본인 확인
        if (!booking.getMember().getId().equals(memberId)) {
            throw new BusinessException(ErrorCode.HANDLE_ACCESS_DENIED, "본인의 티켓만 취소할 수 있습니다.");
        }

        // 경기 시작 전까지만
        if (!LocalDateTime.now().isBefore(booking.getGame().getGameDateTime())) {
            throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "이미 경기가 시작되어 취소할 수 없습니다.");
        }

        // 상태(티켓)
        if (ticket.getStatus() != TicketStatus.ISSUED) {
            throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "취소 가능한 티켓 상태가 아닙니다.");
        }

        Long gameSeatId = ticket.getGameSeat().getId();

        // ✅ 좌석 락 잡고 취소
        seatLockManager.withSeatLocks(List.of(gameSeatId), () -> {

            Ticket lockedTicket = ticketRepository.findById(ticketId)
                    .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "티켓을 찾을 수 없습니다."));

            GameSeat seat = gameSeatRepository.findById(gameSeatId)
                    .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "좌석을 찾을 수 없습니다."));

            if (seat.getStatus() != SeatStatus.SOLD) {
                throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "취소할 수 없는 좌석 상태입니다.");
            }

            // 1) 티켓 취소
            lockedTicket.cancel();

            // 2) 좌석 풀기
            seat.reopenAfterCancel();

            // 3) 예약 금액 차감
            booking.subtractPrice(seat.getPrice());

            // 4) 예약 상태(ISSUED 남은 게 0이면 예약도 CANCELLED)
            long remainIssued = ticketRepository.countByBookingIdAndStatus(booking.getId(), TicketStatus.ISSUED);
            booking.cancelIfNoIssuedTickets(remainIssued == 0);

            return null;
        });
    }

    /*내부 메서드*/
    private boolean isCancelable(Ticket ticket) {
        if (ticket.getStatus() != TicketStatus.ISSUED) return false;
        return LocalDateTime.now().isBefore(ticket.getBooking().getGame().getGameDateTime());
    }

    private String notCancelableReason(Ticket ticket) {
        if (ticket.getStatus().name().equals("CANCELLED")) return "이미 취소된 티켓입니다.";
        if (LocalDateTime.now().isAfter(ticket.getBooking().getGame().getGameDateTime())) {
            return "이미 경기가 시작되어 취소할 수 없습니다.";
        }
        return null;
    }
}
