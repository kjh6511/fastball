package com.fastball.domain.admin.queue.dto;

import com.fastball.domain.booking.entity.enums.QueueMode;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
@Schema(description = "관리자 대기열 모니터링 응답")
public class AdminQueueMonitoringResponse {

    @Schema(description = "경기 ID", example = "101")
    private Long gameId;

    @Schema(description = "경기 일시", example = "2026-02-10T18:30:00")
    private LocalDateTime gameDateTime;

    @Schema(description = "경기명 (원정 vs 홈)", example = "KT 위즈 vs LG 트윈스")
    private String matchName;

    @Schema(description = "대기열 모드", example = "AUTO")
    private QueueMode mode;

    @Schema(description = "자동 모드 임계치", example = "50")
    private int threshold;

    @Schema(description = "스케줄러 1회 입장 처리 인원", example = "10")
    private int batchSize;

    @Schema(description = "현재 대기열 적용 여부", example = "true")
    private boolean queueRequired;

    @Schema(description = "대기열 인원 수", example = "120")
    private long waitingCount;

    @Schema(description = "활성 입장 인원 수", example = "34")
    private long activeCount;

    @Schema(description = "최근 1분 입장 허용 수", example = "80")
    private long allowedPerMinute;

    @Schema(description = "총 좌석 수", example = "1000")
    private long totalSeats;

    @Schema(description = "판매 좌석 수", example = "650")
    private long soldSeats;

    @Schema(description = "선점(PENDING) 좌석 수", example = "20")
    private long pendingSeats;

    @Schema(description = "잔여(AVAILABLE) 좌석 수", example = "330")
    private long availableSeats;
}
