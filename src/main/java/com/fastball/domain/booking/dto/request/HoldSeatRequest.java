package com.fastball.domain.booking.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "좌석 선점 요청")
public class HoldSeatRequest {

    @NotEmpty(message = "좌석 ID는 1개 이상 선택해야 합니다.")
    @Size(max = 4, message = "한 번에 최대 4좌석까지만 예매할 수 있습니다.")
    @Schema(description = "선점할 좌석 ID 목록", example = "[101,102]")
    private List<Long> seatIds;
}

