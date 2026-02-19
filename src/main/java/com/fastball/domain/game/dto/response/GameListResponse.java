package com.fastball.domain.game.dto.response;

import com.fastball.domain.game.entity.Game;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
@AllArgsConstructor
@Schema(description = "경기 목록 응답 DTO")
public class GameListResponse {

    @Schema(description = "경기 고유 ID", example = "1")
    private Long gameId;

    @Schema(description = "경기 일시", example = "2026-03-28T18:30:00")
    private LocalDateTime gameDateTime;

    @Schema(description = "구장 명칭", example = "잠실 야구장")
    private String stadiumName;

    @Schema(description = "홈 팀 명칭", example = "LG 트윈스")
    private String homeTeamName;

    @Schema(description = "홈 팀 ID", example = "1")
    private Long homeTeamId;

    @Schema(description = "원정 팀 명칭", example = "KT 위즈")
    private String awayTeamName;

    @Schema(description = "원정 팀 ID", example = "2")
    private Long awayTeamId;

    @Schema(description = "경기 상태", example = "BEFORE", allowableValues = {"BEFORE", "PROCEEDING", "FINISHED"})
    private String status;

    public static GameListResponse fromEntity(Game game) {
        return GameListResponse.builder()
                .gameId(game.getId())
                .gameDateTime(game.getGameDateTime())
                .stadiumName(game.getStadium().getName())
                .homeTeamName(game.getHomeTeam().getName())
                .homeTeamId(game.getHomeTeam().getId())
                .awayTeamName(game.getAwayTeam().getName())
                .awayTeamId(game.getAwayTeam().getId())
                .status(game.getStatus().name())
                .build();
    }
}
