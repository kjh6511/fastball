package com.fastball.domain.stadium.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Getter;
import java.util.List;

@Getter
@Schema(description = "관리자: 야구장 + 좌석정의(SeatPolicy) 일괄 등록 요청")
public class StadiumCreateRequest {

    @NotBlank(message = "야구장 이름은 필수입니다.")
    @Schema(description = "야구장 이름", example = "잠실 야구장")
    private String name;

    @NotBlank(message = "야구장 위치는 필수입니다.")
    @Schema(description = "야구장 위치", example = "서울")
    private String location;

    @Valid
    @NotEmpty(message = "좌석 정책 목록은 최소 1개 이상 필요합니다.")
    @Schema(description = "좌석 정책(생성 규칙) 목록")
    private List<SeatPolicyCreateRequest> seatPolicies;
}
