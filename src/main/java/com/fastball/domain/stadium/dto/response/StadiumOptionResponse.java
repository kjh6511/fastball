package com.fastball.domain.stadium.dto.response;

import com.fastball.domain.stadium.entity.Stadium;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "야구장 선택용 응답")
public class StadiumOptionResponse {

    @Schema(description = "야구장 ID", example = "1")
    private Long id;

    @Schema(description = "야구장 이름", example = "잠실 야구장")
    private String name;

    @Schema(description = "위치", example = "서울")
    private String location;

    public static StadiumOptionResponse from(Stadium stadium) {
        return new StadiumOptionResponse(
                stadium.getId(),
                stadium.getName(),
                stadium.getLocation()
        );
    }
}
