package com.fastball.domain.admin.queue.dto;

import com.fastball.domain.booking.entity.enums.QueueMode;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "관리자 대기열 정책 응답")
public class AdminQueuePolicyResponse {

    @Schema(description = "대기열 모드", example = "AUTO")
    private QueueMode mode;

    @Schema(description = "자동 모드 임계치", example = "50")
    private int threshold;

    @Schema(description = "스케줄러 1회 입장 처리 인원", example = "10")
    private int batchSize;
}
