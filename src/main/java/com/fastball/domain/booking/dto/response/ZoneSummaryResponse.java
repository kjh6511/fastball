package com.fastball.domain.booking.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "구역별 좌석 요약 정보")
public class ZoneSummaryResponse {

    @Schema(description = "구역 이름", example = "1루 블루석")
    private String section;

    @Schema(description = "좌석 등급", example = "VIP")
    private String grade;

    @Schema(description = "가격", example = "50000")
    private int price;

    @Schema(description = "해당 구역 전체 좌석 수", example = "100")
    private long totalSeats;

    @Schema(description = "현재 예매 가능한 좌석 수", example = "45")
    private long availableSeats;
}