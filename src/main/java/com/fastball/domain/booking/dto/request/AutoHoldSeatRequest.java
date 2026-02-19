package com.fastball.domain.booking.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "자동 좌석 배정 요청")
public class AutoHoldSeatRequest {

    @NotBlank(message = "구역(zone)은 필수입니다.")
    @Schema(description = "구역(Zone)명", example = "1루 응원석")
    private String zone;

    @Min(value = 1, message = "좌석 수는 1 이상이어야 합니다.")
    @Max(value = 4, message = "한 번에 최대 4좌석까지만 예매할 수 있습니다.")
    @Schema(description = "자동 배정 좌석 수", example = "2")
    private int count;
}
