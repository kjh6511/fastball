package com.fastball.domain.ticket.controller;

import com.fastball.domain.ticket.dto.request.MyTicketSearchRequest;
import com.fastball.domain.ticket.dto.response.MyTicketResponse;
import com.fastball.domain.ticket.dto.response.TicketDetailResponse;
import com.fastball.domain.ticket.service.TicketService;
import com.fastball.global.auth.dto.CustomUserDetails;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.common.dto.response.CommonPageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Ticket", description = "티켓(조회/상세/취소) API")
@RestController
@RequestMapping("/tickets")
@RequiredArgsConstructor
public class TicketController {

    private final TicketService ticketService;

    @Operation(summary = "내 티켓 목록", description = "로그인 사용자의 티켓 목록을 상태/구단/일자 조건으로 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<CommonPageResponse<MyTicketResponse>>> getMyTickets(
            @ModelAttribute MyTicketSearchRequest condition,
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(ApiResponse.success(ticketService.getMyTickets(user.getId(), condition)));
    }

    @Operation(summary = "티켓 상세", description = "티켓 상세 정보를 조회합니다.")
    @GetMapping("/{ticketId}")
    public ResponseEntity<ApiResponse<TicketDetailResponse>> getTicketDetail(
            @PathVariable("ticketId") Long ticketId,
            @AuthenticationPrincipal CustomUserDetails user) {
        return ResponseEntity.ok(ApiResponse.success(ticketService.getTicketDetail(ticketId, user.getId())));
    }

    @Operation(summary = "티켓 취소", description = "티켓 상세 화면에서 티켓을 취소합니다. (경기 시작 전, ISSUED 상태만 가능)")
    @PostMapping("/{ticketId}/cancel")
    public ResponseEntity<ApiResponse<Void>> cancel(
            @Parameter(description = "티켓 ID", example = "100") @PathVariable("ticketId") Long ticketId,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        ticketService.cancelTicket(ticketId, user.getId());
        return ResponseEntity.ok(ApiResponse.successMessage("티켓이 취소되었습니다."));
    }
}
