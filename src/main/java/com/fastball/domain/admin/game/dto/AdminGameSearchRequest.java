package com.fastball.domain.admin.game.dto;

import com.fastball.domain.game.dto.request.GameSearchCriteria;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.global.common.dto.request.PageableSearchRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;
import org.springframework.format.annotation.DateTimeFormat;

import java.time.LocalDate;

@Getter
@Setter
@Schema(description = "관리자 경기 검색 조건")
public class AdminGameSearchRequest extends PageableSearchRequest implements GameSearchCriteria {

    @Schema(description = "구장 ID 필터", example = "1")
    private Long stadiumId;

    @Schema(description = "팀 ID 필터 (홈/원정 모두 포함)", example = "3")
    private Long teamId;

    @Schema(description = "경기 날짜 필터", example = "2026-03-28")
    @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
    private LocalDate date;

    @Schema(description = "경기 상태 필터", example = "PROCEEDING")
    private GameStatus status;

    @Schema(description = "정렬 기준 (gameDateTime, createdAt, status)", example = "gameDateTime")
    private String sortBy = "createdAt";

    @Schema(description = "정렬 방향 (asc 또는 desc)", example = "desc")
    private String sortDir = "desc";
}
