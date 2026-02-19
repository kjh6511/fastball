package com.fastball.domain.game.repository;

import com.fastball.domain.booking.entity.QGameSeat;
import com.fastball.domain.game.dto.request.GameSearchCriteria;
import com.fastball.domain.booking.dto.response.SectionSeatResponse;
import com.fastball.domain.booking.dto.response.ZoneSummaryResponse;
import com.fastball.domain.game.entity.Game;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.game.entity.QGame;
import com.fastball.domain.booking.entity.enums.SeatStatus;
import com.fastball.domain.stadium.entity.QStadium;
import com.fastball.domain.team.entity.QTeam;
import com.querydsl.core.types.Projections;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.core.types.dsl.CaseBuilder;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.PageImpl;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RequiredArgsConstructor
public class GameRepositoryImpl implements GameRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<Game> searchGames(GameSearchCriteria condition) {
        return searchGames(condition, false);
    }

    @Override
    public Page<Game> searchUpcomingGames(GameSearchCriteria condition) {
        return searchGames(condition, true);
    }

    private Page<Game> searchGames(GameSearchCriteria condition, boolean upcomingOnly) {

        QGame game = QGame.game;
        QStadium stadium = QStadium.stadium;
        QTeam homeTeam = new QTeam("homeTeam");//조인 별칭을 정의
        QTeam awayTeam = new QTeam("awayTeam");

        List<Game> content = queryFactory
                .selectFrom(game)
                .join(game.stadium, stadium).fetchJoin()
                .join(game.homeTeam, homeTeam).fetchJoin()
                .join(game.awayTeam, awayTeam).fetchJoin()
                .where(
                        stadiumEq(condition.getStadiumId()),
                        teamEq(condition.getTeamId()),
                        dateEq(condition.getDate()),
                        statusEq(condition.getStatus()),
                        upcomingOnly ? fromToday() : null
                )
                .offset((long) condition.getPage() * condition.getSize())
                .limit(condition.getSize())
                .orderBy(orderBy(condition))
                .fetch();

        Long total = queryFactory
                .select(game.count())
                .from(game)
                .where(
                        stadiumEq(condition.getStadiumId()),
                        teamEq(condition.getTeamId()),
                        dateEq(condition.getDate()),
                        statusEq(condition.getStatus()),
                        upcomingOnly ? fromToday() : null
                )
                .fetchOne();

        return new PageImpl<>(content, PageRequest.of(condition.getPage(), condition.getSize()), total != null ? total : 0L);
    }

    private BooleanExpression stadiumEq(Long stadiumId) {
        return stadiumId != null ? QGame.game.stadium.id.eq(stadiumId) : null;
    }

    private BooleanExpression teamEq(Long teamId) {
        if (teamId == null) return null;
        // 홈팀이거나 원정팀인 경우 모두 포함
        return QGame.game.homeTeam.id.eq(teamId).or(QGame.game.awayTeam.id.eq(teamId));
    }

    private BooleanExpression dateEq(LocalDate date) {
        if (date == null) return null;
        // LocalDateTime에서 날짜만 비교하기 위해 처리
        return QGame.game.gameDateTime.between(
                date.atStartOfDay(),
                date.atTime(LocalTime.MAX)
        );
    }

    private BooleanExpression statusEq(GameStatus status) {
        return status == null ? null : QGame.game.status.eq(status);
    }

    private BooleanExpression fromToday() {
        return QGame.game.gameDateTime.goe(LocalDate.now().atStartOfDay());
    }

    private BooleanExpression teamNameContains(String teamName) {
        return StringUtils.hasText(teamName) ?
                QGame.game.homeTeam.name.contains(teamName).or(QGame.game.awayTeam.name.contains(teamName)) : null;
    }

    private OrderSpecifier<?> orderBy(GameSearchCriteria condition) {
        String sortBy = condition.getSortBy() == null ? "createdAt" : condition.getSortBy();
        String sortDir = condition.getSortDir() == null ? "desc" : condition.getSortDir();
        boolean asc = "asc".equalsIgnoreCase(sortDir);

        if ("gameDateTime".equalsIgnoreCase(sortBy)) {
            return asc ? QGame.game.gameDateTime.asc() : QGame.game.gameDateTime.desc();
        }
        if ("status".equalsIgnoreCase(sortBy)) {
            return asc ? QGame.game.status.asc() : QGame.game.status.desc();
        }
        return asc ? QGame.game.createdAt.asc() : QGame.game.createdAt.desc();
    }

    @Override
    public List<ZoneSummaryResponse> getSectionSummaries(Long gameId) {
        QGameSeat gameSeat = QGameSeat.gameSeat;
        return queryFactory
                .select(Projections.constructor(ZoneSummaryResponse.class,
                        gameSeat.zone,
                        gameSeat.grade,
                        gameSeat.price,
                        gameSeat.count(),
                        // AVAILABLE 상태인 좌석만 카운트 (동적 쿼리 활용)
                        new CaseBuilder()
                                .when(gameSeat.status.eq(SeatStatus.AVAILABLE)).then(1L)
                                .otherwise(0L).sum()
                ))
                .from(gameSeat)
                .where(gameSeat.game.id.eq(gameId))
                .groupBy(gameSeat.zone, gameSeat.grade, gameSeat.price)
                .fetch();
    }

    @Override
    public List<SectionSeatResponse> getSectionSeats(Long gameId, String sectionName) {
        QGameSeat gameSeat = QGameSeat.gameSeat;

        return queryFactory
                .select(Projections.constructor(SectionSeatResponse.class,
                        gameSeat.id,
                        gameSeat.seatRow,
                        gameSeat.seatNumber,
                        gameSeat.price,
                        gameSeat.status.stringValue() // Enum을 String으로 변환
                ))
                .from(gameSeat)
                .where(
                        gameSeat.game.id.eq(gameId),
                        gameSeat.zone.eq(sectionName)
                )
                .orderBy(gameSeat.seatRow.asc(), gameSeat.seatNumber.asc())
                .fetch();
    }
}
