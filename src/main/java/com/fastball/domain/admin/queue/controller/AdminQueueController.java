package com.fastball.domain.admin.queue.controller;

import com.fastball.domain.admin.queue.dto.AdminQueueMonitoringResponse;
import com.fastball.domain.admin.queue.dto.AdminQueuePolicyResponse;
import com.fastball.domain.admin.queue.dto.AdminQueuePolicyUpdateRequest;
import com.fastball.domain.admin.queue.dto.AdminQueueSummaryResponse;
import com.fastball.domain.booking.entity.enums.QueueMode;
import com.fastball.domain.booking.service.QueueService;
import com.fastball.global.common.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

@Tag(name = "Admin Queue", description = "관리자 대기열 운영/모니터링 API")
@RestController
@RequestMapping("/admin/queues")
@RequiredArgsConstructor
public class AdminQueueController {

    private final QueueService queueService;
    private static final ZoneId KST = ZoneId.of("Asia/Seoul");
    private static final DateTimeFormatter DATE_KEY_FORMAT = DateTimeFormatter.BASIC_ISO_DATE;

    @Operation(summary = "대기열 정책 조회")
    @GetMapping("/policy")
    public ResponseEntity<ApiResponse<AdminQueuePolicyResponse>> getPolicy() {
        AdminQueuePolicyResponse response = new AdminQueuePolicyResponse(
                queueService.getQueueMode(),
                queueService.getQueueThreshold(),
                queueService.getBatchSize()
        );
        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "대기열 정책 수정", description = "대기열 모드(FORCE_ON/FORCE_OFF/AUTO)와 자동 모드 임계치를 변경합니다.")
    @PatchMapping("/policy")
    public ResponseEntity<ApiResponse<Void>> updatePolicy(
            @Valid @RequestBody AdminQueuePolicyUpdateRequest request
    ) {
        queueService.updatePolicy(request.getMode(), request.getThreshold(), request.getBatchSize());
        return ResponseEntity.ok(ApiResponse.successMessage("대기열 정책이 변경되었습니다."));
    }

    @Operation(summary = "대기열 모니터링 조회", description = "gameId를 주면 단건, 없으면 예매중 경기 전체를 조회합니다.")
    @GetMapping("/monitoring")
    public ResponseEntity<ApiResponse<List<AdminQueueMonitoringResponse>>> getMonitoring(
            @RequestParam(value = "gameId", required = false) Long gameId
    ) {
        QueueMode mode = queueService.getQueueMode();
        int threshold = queueService.getQueueThreshold();
        int batchSize = queueService.getBatchSize();

        List<Long> gameIds = gameId == null
                ? queueService.getMonitoringGameIds()
                : List.of(gameId);
        Map<Long, QueueService.QueueGameInfo> gameInfoMap = queueService.getGameInfoMap(gameIds);
        Map<Long, QueueService.QueueSeatStats> seatStatsMap = queueService.getSeatStatsMap(gameIds);

        List<AdminQueueMonitoringResponse> response = gameIds.stream()
                .map(id -> {
                    QueueService.QueueGameInfo info = gameInfoMap.get(id);
                    QueueService.QueueSeatStats seatStats = seatStatsMap.get(id);
                    return new AdminQueueMonitoringResponse(
                            id,
                            info == null ? null : info.gameDateTime(),
                            info == null ? "알 수 없는 경기" : info.matchName(),
                            mode,
                            threshold,
                            batchSize,
                            queueService.isQueueRequired(id),
                            queueService.getWaitingCountForAdmin(id),
                            queueService.getActiveCountForAdmin(id),
                            queueService.getAllowedPerMinute(id),
                            seatStats == null ? 0L : seatStats.totalSeats(),
                            seatStats == null ? 0L : seatStats.soldSeats(),
                            seatStats == null ? 0L : seatStats.pendingSeats(),
                            seatStats == null ? 0L : seatStats.availableSeats()
                    );
                })
                .toList();

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "대기열 요약 조회", description = "오늘 누적 입장 수와 현재 대기열 핵심 지표를 요약 조회합니다.")
    @GetMapping("/summary")
    public ResponseEntity<ApiResponse<AdminQueueSummaryResponse>> getSummary() {
        QueueMode mode = queueService.getQueueMode();
        int threshold = queueService.getQueueThreshold();
        int batchSize = queueService.getBatchSize();

        List<Long> gameIds = queueService.getMonitoringGameIds();
        long totalWaiting = 0L;
        long totalActive = 0L;
        int queueRequiredGameCount = 0;

        for (Long gameId : gameIds) {
            totalWaiting += queueService.getWaitingCountForAdmin(gameId);
            totalActive += queueService.getActiveCountForAdmin(gameId);
            if (queueService.isQueueRequired(gameId)) {
                queueRequiredGameCount++;
            }
        }

        AdminQueueSummaryResponse response = new AdminQueueSummaryResponse(
                LocalDate.now(KST).format(DATE_KEY_FORMAT),
                mode,
                threshold,
                batchSize,
                gameIds.size(),
                queueRequiredGameCount,
                totalWaiting,
                totalActive,
                queueService.getTodayActivatedCount(),
                queueService.getTodayAllowedCount()
        );

        return ResponseEntity.ok(ApiResponse.success(response));
    }
}
