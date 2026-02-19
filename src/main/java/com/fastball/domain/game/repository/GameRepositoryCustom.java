package com.fastball.domain.game.repository;

import com.fastball.domain.game.dto.request.GameSearchCriteria;
import com.fastball.domain.booking.dto.response.SectionSeatResponse;
import com.fastball.domain.booking.dto.response.ZoneSummaryResponse;
import com.fastball.domain.game.entity.Game;
import org.springframework.data.domain.Page;

import java.util.List;

public interface GameRepositoryCustom {
    Page<Game> searchGames(GameSearchCriteria condition);
    Page<Game> searchUpcomingGames(GameSearchCriteria condition);
    List<ZoneSummaryResponse> getSectionSummaries(Long gameId);
    List<SectionSeatResponse> getSectionSeats(Long gameId, String sectionName);
}
