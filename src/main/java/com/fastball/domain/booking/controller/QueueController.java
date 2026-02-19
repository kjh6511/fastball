package com.fastball.domain.booking.controller;

import com.fastball.domain.booking.dto.response.QueueStatusResponse;
import com.fastball.domain.booking.service.QueueService;
import com.fastball.global.auth.dto.CustomUserDetails;
import com.fastball.global.common.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Queue", description = "대기열 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/queue")
public class QueueController {

    private final QueueService queueService;

    @Operation(summary = "대기열 입장", description = "해당 경기 예매 대기열에 입장합니다. 이미 입장한 경우 상태만 반환합니다.")
    @PostMapping("/games/{gameId}/enter")
    public ResponseEntity<ApiResponse<QueueStatusResponse>> enter(
            @PathVariable("gameId") Long gameId,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        return ResponseEntity.ok(ApiResponse.success(queueService.enterQueue(gameId, user.getId())));
    }

    @Operation(summary = "대기열 상태 조회", description = "현재 대기 순번과 입장 가능 여부를 조회합니다.")
    @GetMapping("/games/{gameId}/status")
    public ResponseEntity<ApiResponse<QueueStatusResponse>> status(
            @PathVariable("gameId") Long gameId,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        return ResponseEntity.ok(ApiResponse.success(queueService.getStatus(gameId, user.getId())));
    }

    @Operation(summary = "대기열 이탈", description = "대기열에서 나갑니다. (예매 완료/취소/페이지 이탈 시 호출)")
    @PostMapping("/games/{gameId}/leave")
    public ResponseEntity<ApiResponse<Void>> leave(
            @PathVariable("gameId") Long gameId,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        queueService.leaveQueue(gameId, user.getId());
        return ResponseEntity.ok(ApiResponse.successMessage("대기열에서 나갔습니다."));
    }
}
