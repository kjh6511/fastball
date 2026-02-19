package com.fastball.domain.stadium.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.Getter;

@Getter
@Schema(description = "관리자: 좌석 정책(SeatPolicy) 등록 요청 - 실제 좌석이 아니라 '좌석 생성 규칙'입니다.")
public class SeatPolicyCreateRequest {

    @NotBlank(message = "구역(zone)은 필수입니다.")
    @Schema(description = "구역명(Zone). 예: 1루 응원석, 3루 응원석, 외야석", example = "1루 응원석")
    private String zone;

    @NotBlank(message = "시작 행(startRow)은 필수입니다.")
    @Pattern(regexp = "^[A-Z]$", message = "startRow는 A~Z 한 글자여야 합니다.")
    @Schema(description = "좌석 행 시작값. 예: A", example = "A")
    private String startRow;

    @NotBlank(message = "끝 행(endRow)은 필수입니다.")
    @Pattern(regexp = "^[A-Z]$", message = "endRow는 A~Z 한 글자여야 합니다.")
    @Schema(description = "좌석 행 끝값. 예: D", example = "D")
    private String endRow;

    @Min(value = 1, message = "시작 번호(startNumber)는 1 이상이어야 합니다.")
    @Schema(description = "좌석 번호 시작값", example = "1")
    private int startNumber;

    @Min(value = 1, message = "끝 번호(endNumber)는 1 이상이어야 합니다.")
    @Schema(description = "좌석 번호 끝값", example = "20")
    private int endNumber;

    @NotBlank(message = "등급(grade)은 필수입니다.")
    @Schema(description = "좌석 등급. 가격 정책/표시용(예: A, B, VIP)", example = "A")
    private String grade;

    @Min(value = 0, message = "가격은 0 이상이어야 합니다.")
    private int basePrice;

}
