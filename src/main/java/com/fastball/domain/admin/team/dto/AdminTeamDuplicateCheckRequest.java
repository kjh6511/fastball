package com.fastball.domain.admin.team.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "관리자 구단명/약칭 중복 검사 요청")
public class AdminTeamDuplicateCheckRequest {

    @Schema(description = "구단명", example = "NC 다이노스")
    private String name;

    @Schema(description = "구단 약칭", example = "NC")
    private String shortName;
}
