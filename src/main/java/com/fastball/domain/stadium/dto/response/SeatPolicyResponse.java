package com.fastball.domain.stadium.dto.response;

import com.fastball.domain.stadium.entity.SeatPolicy;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "좌석 정책 응답")
public class SeatPolicyResponse {

    @Schema(description = "좌석 정책 ID", example = "1")
    private Long id;

    @Schema(description = "좌석 구역", example = "1루 응원석")
    private String zone;

    @Schema(description = "시작 행", example = "A")
    private String startRow;

    @Schema(description = "끝 행", example = "D")
    private String endRow;

    @Schema(description = "시작 번호", example = "1")
    private int startNumber;

    @Schema(description = "끝 번호", example = "20")
    private int endNumber;

    @Schema(description = "좌석 등급", example = "A")
    private String grade;

    @Schema(description = "기본 가격", example = "15000")
    private int basePrice;

    public static SeatPolicyResponse from(SeatPolicy policy) {
        SeatPolicyResponse dto = new SeatPolicyResponse();
        dto.id = policy.getId();
        dto.zone = policy.getZone();
        dto.startRow = policy.getStartRow();
        dto.endRow = policy.getEndRow();
        dto.startNumber = policy.getStartNumber();
        dto.endNumber = policy.getEndNumber();
        dto.grade = policy.getGrade();
        dto.basePrice = policy.getBasePrice();
        return dto;
    }
}
