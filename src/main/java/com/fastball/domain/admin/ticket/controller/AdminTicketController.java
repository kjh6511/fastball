package com.fastball.domain.admin.ticket.controller;

import com.fastball.domain.admin.ticket.dto.AdminTicketSearchRequest;
import com.fastball.domain.ticket.dto.response.AdminTicketListResponse;
import com.fastball.domain.ticket.service.TicketService;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.common.dto.response.CommonPageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "Admin Ticket", description = "관리자 티켓 관리 API")
@RestController
@RequestMapping("/admin/tickets")
@RequiredArgsConstructor
public class AdminTicketController {

    private final TicketService ticketService;

    @Operation(summary = "티켓 목록 조회 (관리자, 페이징)")
    @GetMapping
    public ResponseEntity<ApiResponse<CommonPageResponse<AdminTicketListResponse>>> searchTickets(
            @ModelAttribute AdminTicketSearchRequest condition
    ) {
        return ResponseEntity.ok(ApiResponse.success(ticketService.searchAdminTickets(condition)));
    }
}
