package com.fastball.domain.game.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "경기 일정 파일 업로드 결과")
public class GameScheduleUploadResult {

    @Schema(description = "실제 등록 건수", example = "18")
    private int registeredCount;

    @Schema(description = "중복 스킵 건수", example = "12")
    private int skippedDuplicateCount;

    @Schema(description = "실패 건수", example = "1")
    private int failedCount;
}
