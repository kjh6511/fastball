package com.fastball.domain.stadium.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;

@Getter
@Schema(description = "좌석 정책(정의) 등록 요청")
public class SeatPolicyRequest {

    @Schema(example = "1루 응원석")
    private String zone;

    @Schema(example = "A")
    private String startRow;

    @Schema(example = "D")
    private String endRow;

    @Schema(example = "1")
    private int startNumber;

    @Schema(example = "20")
    private int endNumber;

    @Schema(example = "A")
    private String grade;
}
