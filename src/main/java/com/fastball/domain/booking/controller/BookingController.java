package com.fastball.domain.booking.controller;

import com.fastball.domain.booking.dto.request.AutoHoldSeatRequest;
import com.fastball.domain.booking.dto.request.HoldSeatRequest;
import com.fastball.domain.booking.dto.response.BookingSummaryResponse;
import com.fastball.domain.booking.service.BookingService;
import com.fastball.domain.booking.dto.response.SectionSeatResponse;
import com.fastball.domain.booking.dto.response.ZoneSummaryResponse;
import com.fastball.global.auth.dto.CustomUserDetails;
import com.fastball.global.common.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Booking", description = "예매 API")
@RestController
@RequestMapping("/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @Operation(summary = "구역별 좌석 요약 조회", description = "예매 화면에서 구역(Zone)별 전체 좌석 수와 잔여 좌석 수를 조회합니다.")
    @GetMapping("/games/{gameId}/zones/summary")
    public ResponseEntity<ApiResponse<List<ZoneSummaryResponse>>> getZoneSummaries(
            @Parameter(description = "경기 ID", example = "1")
            @PathVariable("gameId") Long gameId,
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getZoneSummaries(gameId, user.getId())));
    }

    @Operation(summary = "구역 좌석 목록 조회", description = "선택한 구역(Zone)의 좌석 배치 및 상태를 조회합니다.")
    @GetMapping("/games/{gameId}/zones/seats")
    public ResponseEntity<ApiResponse<List<SectionSeatResponse>>> getZoneSeats(
            @Parameter(description = "경기 ID", example = "1")
            @PathVariable("gameId") Long gameId,
            @Parameter(description = "구역(Zone)명", example = "1루 응원석")
            @RequestParam("zone") String zone,
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getZoneSeats(gameId, zone, user.getId())));
    }

    @Operation(summary = "좌석 선점", description = "선택한 좌석을 임시 선점합니다. (최대 4좌석, 5분 유지)")
    @PostMapping("/games/{gameId}/hold")
    public ResponseEntity<ApiResponse<Long>> holdSeats(
            @Parameter(description = "경기 ID", example = "1")
            @PathVariable("gameId") Long gameId,
            @RequestBody @Valid HoldSeatRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {
        Long bookingId = bookingService.holdSeatsWithLock(user.getId(), gameId, request.getSeatIds());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(bookingId));
    }

    @Operation(summary = "좌석 자동 배정 선점", description = "구역/좌석수 기준으로 좌석을 자동 배정하여 임시 선점합니다. (최대 4좌석, 5분 유지)")
    @PostMapping("/games/{gameId}/auto-hold")
    public ResponseEntity<ApiResponse<Long>> autoHoldSeats(
            @Parameter(description = "경기 ID", example = "1")
            @PathVariable("gameId") Long gameId,
            @RequestBody @Valid AutoHoldSeatRequest request,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        Long bookingId = bookingService.autoHoldSeats(user.getId(), gameId, request.getZone(), request.getCount());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(bookingId));
    }

    @Operation(summary = "결제 요약 조회", description = "결제 페이지에 표시할 예약 요약 정보를 조회합니다.")
    @GetMapping("/{bookingId}/summary")
    public ResponseEntity<ApiResponse<BookingSummaryResponse>> getPaymentSummary(
            @Parameter(description = "예약(Booking) ID", example = "100")
            @PathVariable("bookingId") Long bookingId,
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getBookingSummary(bookingId, user.getId())));
    }

    @Operation(summary = "결제 완료", description = "선점된 좌석을 결제 처리하여 예매를 확정합니다.")
    @PostMapping("/{bookingId}/pay")
    public ResponseEntity<ApiResponse<String>> completePayment(
            @Parameter(description = "예약(Booking) ID", example = "100")
            @PathVariable("bookingId") Long bookingId,
            @AuthenticationPrincipal CustomUserDetails user) {
        bookingService.completePayment(bookingId, user.getId());
        return ResponseEntity.ok(ApiResponse.success("결제가 완료되었습니다."));
    }

    @Operation(summary = "예약 취소", description = "선점 중(HOLDING)인 예약을 취소하고 좌석을 즉시 해제합니다.")
    @PostMapping("/{bookingId}/cancel")
    public ResponseEntity<ApiResponse<String>> cancel(
            @PathVariable("bookingId") Long bookingId,
            @AuthenticationPrincipal CustomUserDetails user) {
        bookingService.cancelBooking(bookingId, user.getId());
        return ResponseEntity.ok(ApiResponse.success("예약이 취소되었습니다."));
    }

}
