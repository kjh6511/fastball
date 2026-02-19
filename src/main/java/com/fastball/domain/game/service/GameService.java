package com.fastball.domain.game.service;

import com.fastball.domain.booking.dto.response.ZoneSummaryResponse;
import com.fastball.domain.admin.game.dto.AdminGameSearchRequest;
import com.fastball.domain.booking.service.GameSeatGenerator;
import com.fastball.domain.game.dto.request.GameCreateRequest;
import com.fastball.domain.game.dto.request.GameSearchCondition;
import com.fastball.domain.game.dto.response.*;
import com.fastball.domain.game.entity.Game;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.game.repository.GameRepository;
import com.fastball.domain.booking.repository.GameSeatRepository;
import com.fastball.domain.booking.repository.GameSeatStats;
import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.domain.stadium.repository.StadiumRepository;
import com.fastball.domain.team.entity.Team;
import com.fastball.domain.team.repository.TeamRepository;
import com.fastball.global.common.dto.response.CommonPageResponse;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class GameService {

    private final GameRepository gameRepository;
    private final StadiumRepository stadiumRepository;
    private final TeamRepository teamRepository;
    private final GameSeatRepository gameSeatRepository;
    private final GameSeatGenerator gameSeatGenerator;

    //경기 생성(예매좌석 자동 생성)
    @Transactional
    public void createGame(GameCreateRequest dto) {
        Stadium stadium = stadiumRepository.findById(dto.getStadiumId())
                .orElseThrow(() -> new BusinessException(ErrorCode.STADIUM_NOT_FOUND));
        Team homeTeam = teamRepository.findById(dto.getHomeTeamId())
                .orElseThrow(() -> new BusinessException(ErrorCode.TEAM_NOT_FOUND));
        Team awayTeam = teamRepository.findById(dto.getAwayTeamId())
                .orElseThrow(() -> new BusinessException(ErrorCode.TEAM_NOT_FOUND));

        if (gameRepository.existsByStadiumAndGameDateTime(stadium, dto.getGameDateTime())) {
            throw new BusinessException(ErrorCode.BUSINESS_RULE_VIOLATION, "같은 구장/시간의 경기가 이미 등록되어 있습니다.");
        }

        Game game = gameRepository.save(dto.toEntity(stadium, homeTeam, awayTeam));
        //자동 오픈 시간 세팅(없으면 기본값)
        if (game.getBookingOpenAt() == null) {
            game.changeBookingOpenAt(BookingOpenTimePolicy.defaultOpenAt(game.getGameDateTime()));
        }
        game.changeStatus(GameStatus.BEFORE);
        gameRepository.save(game);
        //GameSeat 대량 생성
        gameSeatGenerator.generateForGame(game);
    }

    // 사용자용 경기 목록을 조회한다.
    public CommonPageResponse<GameListResponse> getGameList(GameSearchCondition condition) {
        Page<Game> gamePage = gameRepository.searchUpcomingGames(condition);
        return new CommonPageResponse<>(gamePage.map(GameListResponse::fromEntity));
    }

    // 관리자용 경기 목록을 조회한다.
    public CommonPageResponse<AdminGameListResponse> getAdminGameList(AdminGameSearchRequest condition) {
        Page<Game> gamePage = gameRepository.searchGames(condition);
        List<Long> gameIds = gamePage.getContent().stream()
                .map(Game::getId)
                .toList();
        List<GameSeatStats> statsList = gameSeatRepository.findStatsByGameIds(gameIds);
        Map<Long, GameSeatStats> statsMap = statsList.stream()
                .collect(Collectors.toMap(GameSeatStats::getGameId, s -> s));

        Page<AdminGameListResponse> adminPage = gamePage.map(game ->
                AdminGameListResponse.from(game, statsMap.get(game.getId())));
        return new CommonPageResponse<>(adminPage);
    }

    // 관리자 요청으로 경기 상태를 변경한다.
    @Transactional
    public void changeGameStatus(Long gameId, GameStatus status) {
        Game game = gameRepository.findById(gameId)
                .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "경기를 찾을 수 없습니다."));
        game.changeStatus(status);
    }

    //경기 상세
    public GameDetailResponse getGameDetail(Long gameId) {
        Game game = gameRepository.findById(gameId)
                .orElseThrow(() -> new EntityNotFoundException("경기를 찾을 수 없습니다."));
        List<ZoneSummaryResponse> sectionSummaries = gameRepository.getSectionSummaries(gameId);
        return GameDetailResponse.builder()
                .gameInfo(GameListResponse.fromEntity(game))
                .sections(sectionSummaries)
                .build();
    }

}
