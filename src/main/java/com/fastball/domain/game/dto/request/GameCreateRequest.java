package com.fastball.domain.game.dto.request;

import com.fastball.domain.game.entity.Game;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.domain.team.entity.Team;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "경기 등록 요청")
public class GameCreateRequest {

    @Schema(description = "경기장 ID", example = "1")
    private Long stadiumId;

    @Schema(description = "경기 시작 일시", example = "2026-03-28T18:30:00")
    private LocalDateTime gameDateTime;

    @Schema(description = "홈 팀", example = "1")
    private Long homeTeamId;

    @Schema(description = "원정 팀", example = "2")
    private Long awayTeamId;

    public Game toEntity(Stadium stadium, Team homeTeam, Team awayTeam) {
        return Game.builder()
                .stadium(stadium)
                .homeTeam(homeTeam)
                .awayTeam(awayTeam)
                .gameDateTime(this.gameDateTime)
                .status(GameStatus.BEFORE)
                .build();
    }

}

