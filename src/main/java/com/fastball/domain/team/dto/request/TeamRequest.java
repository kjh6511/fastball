package com.fastball.domain.team.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(description = "구단 등록 요청 데이터")
public class TeamRequest {

    @Schema(description = "구단 풀네임", example = "LG 트윈스")
    private String name;

    @Schema(description = "구단 약칭", example = "LG")
    private String shortName;

    @Schema(description = "홈구장 ID", example = "1")
    private Long stadiumId;
}
