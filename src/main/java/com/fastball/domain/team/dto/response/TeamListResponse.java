package com.fastball.domain.team.dto.response;

import com.fastball.domain.team.entity.Team;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@AllArgsConstructor
@NoArgsConstructor
@Schema(description = "구단 목록 조회 응답")
public class TeamListResponse {

    @Schema(description = "구단 ID", example = "1")
    private Long id;

    @Schema(description = "구단명", example = "LG 트윈스")
    private String name;

    @Schema(description = "구단 약칭", example = "LG")
    private String shortName;

    @Schema(description = "로고 이미지 URL", example = "/images/lg.png")
    private String logoUrl;

    @Schema(description = "홈구장 ID", example = "1")
    private Long stadiumId;

    @Schema(description = "홈구장 이름", example = "잠실 야구장")
    private String stadiumName;

    public static TeamListResponse from(Team team) {
        TeamListResponse dto = new TeamListResponse();
        dto.id = team.getId();
        dto.name = team.getName();
        dto.shortName = team.getShortName();
        dto.logoUrl = team.getLogoUrl();
        dto.stadiumId = team.getHomeStadium().getId();
        dto.stadiumName = team.getHomeStadium().getName();
        return dto;
    }
}
