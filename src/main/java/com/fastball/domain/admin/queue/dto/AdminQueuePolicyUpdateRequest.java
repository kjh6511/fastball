package com.fastball.domain.admin.queue.dto;

import com.fastball.domain.booking.entity.enums.QueueMode;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "관리자 대기열 정책 수정 요청")
public class AdminQueuePolicyUpdateRequest {

    @NotNull
    @Schema(description = "대기열 모드 (FORCE_ON, FORCE_OFF, AUTO)", example = "AUTO")
    private QueueMode mode;

    @NotNull
    @Min(1)
    @Schema(description = "자동 모드 임계치(1 이상)", example = "50")
    private Integer threshold;

    @NotNull
    @Min(1)
    @Schema(description = "스케줄러 1회 입장 처리 인원(1 이상)", example = "10")
    private Integer batchSize;
}
