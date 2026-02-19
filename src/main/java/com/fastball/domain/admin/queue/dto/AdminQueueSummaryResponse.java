package com.fastball.domain.admin.queue.dto;

import com.fastball.domain.booking.entity.enums.QueueMode;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "관리자 대기열 요약 응답")
public class AdminQueueSummaryResponse {

    @Schema(description = "기준일(yyyyMMdd)", example = "20260210")
    private String date;

    @Schema(description = "대기열 모드", example = "AUTO")
    private QueueMode mode;

    @Schema(description = "자동 모드 임계치", example = "50")
    private int threshold;

    @Schema(description = "스케줄러 1회 입장 처리 인원", example = "10")
    private int batchSize;

    @Schema(description = "예매중 경기 수", example = "4")
    private int proceedingGameCount;

    @Schema(description = "현재 대기열 적용 경기 수", example = "2")
    private int queueRequiredGameCount;

    @Schema(description = "현재 전체 대기 인원 수", example = "210")
    private long totalWaitingCount;

    @Schema(description = "현재 전체 active 인원 수", example = "48")
    private long totalActiveCount;

    @Schema(description = "오늘 전체 입장(활성 전환) 누적 수", example = "1240")
    private long todayActivatedCount;

    @Schema(description = "오늘 대기열 배치 입장 허용 누적 수", example = "980")
    private long todayAllowedCount;
}
