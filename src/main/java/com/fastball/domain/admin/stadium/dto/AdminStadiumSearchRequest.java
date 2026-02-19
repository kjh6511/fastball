package com.fastball.domain.admin.stadium.dto;

import com.fastball.global.common.dto.request.PageableSearchRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "관리자 야구장 검색 조건")
public class AdminStadiumSearchRequest extends PageableSearchRequest {

    @Schema(description = "검색어 (야구장명/지역)")
    private String keyword;

    @Schema(description = "정렬 기준 (name 또는 createdAt)", example = "name")
    private String sortBy = "createdAt";

    @Schema(description = "정렬 방향 (asc 또는 desc)", example = "asc")
    private String sortDir = "desc";
}
