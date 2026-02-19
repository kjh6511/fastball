package com.fastball.domain.admin.team.dto;

import com.fastball.global.common.dto.request.PageableSearchRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "관리자 구단 검색 조건")
public class AdminTeamSearchRequest extends PageableSearchRequest {

    @Schema(description = "검색어 (구단명/약칭/구장명)")
    private String keyword;

    @Schema(description = "홈구장 ID")
    private Long stadiumId;

    @Schema(description = "멤버십 여부")
    private Boolean hasMembership;

    @Schema(description = "정렬 기준 (name, shortName, stadiumName, createdAt)", example = "name")
    private String sortBy = "createdAt";

    @Schema(description = "정렬 방향 (asc 또는 desc)", example = "desc")
    private String sortDir = "desc";
}
