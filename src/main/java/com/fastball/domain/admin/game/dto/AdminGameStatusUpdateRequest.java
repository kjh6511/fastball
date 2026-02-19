package com.fastball.domain.admin.game.dto;

import com.fastball.domain.game.entity.enums.GameStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Schema(description = "관리자 경기 상태 변경 요청")
public class AdminGameStatusUpdateRequest {

    @NotNull
    @Schema(description = "변경할 경기 상태", example = "PROCEEDING")
    private GameStatus status;
}
