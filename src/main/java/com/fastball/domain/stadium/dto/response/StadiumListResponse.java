package com.fastball.domain.stadium.dto.response;

import com.fastball.domain.stadium.entity.SeatPolicy;
import com.fastball.domain.stadium.entity.Stadium;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "야구장 목록 조회 응답")
public class StadiumListResponse {

    @Schema(description = "야구장 ID", example = "1")
    private Long id;

    @Schema(description = "야구장 이름", example = "잠실 야구장")
    private String name;

    @Schema(description = "위치", example = "서울")
    private String location;

    @Schema(description = "좌석 정책 목록")
    private List<SeatPolicyResponse> seatPolicies;

    public static StadiumListResponse from(Stadium stadium) {
        StadiumListResponse dto = new StadiumListResponse();
        dto.id = stadium.getId();
        dto.name = stadium.getName();
        dto.location = stadium.getLocation();
        dto.seatPolicies = stadium.getSeatPolicies().stream()
                .map(SeatPolicyResponse::from)
                .toList();
        return dto;
    }

    public static StadiumListResponse from(Stadium stadium, List<SeatPolicy> policies) {
        StadiumListResponse dto = new StadiumListResponse();
        dto.id = stadium.getId();
        dto.name = stadium.getName();
        dto.location = stadium.getLocation();
        dto.seatPolicies = policies.stream()
                .map(SeatPolicyResponse::from)
                .toList();
        return dto;
    }
}
