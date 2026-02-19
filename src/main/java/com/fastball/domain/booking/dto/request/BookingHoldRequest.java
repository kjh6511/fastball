package com.fastball.domain.booking.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;

import java.util.List;

@Getter
@Schema(description = "좌석 선점 요청")
public class BookingHoldRequest {

    @NotNull
    @Schema(description = "경기 ID", example = "1")
    private Long gameId;

    @NotEmpty
    @Schema(description = "선점할 좌석 ID 목록(최대 4개)", example = "[101,102]")
    private List<Long> seatIds;
}
