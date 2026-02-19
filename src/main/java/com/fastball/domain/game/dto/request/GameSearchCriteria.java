package com.fastball.domain.game.dto.request;

import com.fastball.domain.game.entity.enums.GameStatus;

import java.time.LocalDate;

public interface GameSearchCriteria {
    Long getStadiumId();
    Long getTeamId();
    LocalDate getDate();
    int getPage();
    int getSize();
    String getSortBy();
    String getSortDir();

    default GameStatus getStatus() {
        return null;
    }
}
