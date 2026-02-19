package com.fastball.domain.booking.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "대기열 상태 응답")
public class QueueStatusResponse {

    @Schema(description = "대기 순번 (1부터 시작, 대기열에 없으면 0)", example = "23")
    private long position;

    @Schema(description = "현재 대기열 인원 수", example = "150")
    private long waitingCount;

    @Schema(description = "입장 가능 여부", example = "false")
    private boolean allowed;

    public static QueueStatusResponse waiting(long position, long waitingCount) {
        return new QueueStatusResponse(position, waitingCount, false);
    }

    public static QueueStatusResponse active(long waitingCount) {
        return new QueueStatusResponse(0, waitingCount, true);
    }
}
