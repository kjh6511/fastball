package com.fastball.domain.ticket.repository;

import com.fastball.domain.admin.ticket.dto.AdminTicketSearchRequest;
import com.fastball.domain.booking.entity.QBooking;
import com.fastball.domain.game.entity.QGame;
import com.fastball.domain.team.entity.QTeam;
import com.fastball.domain.ticket.dto.request.MyTicketSearchRequest;
import com.fastball.domain.ticket.entity.QTicket;
import com.fastball.domain.ticket.entity.Ticket;
import com.fastball.domain.ticket.entity.enums.TicketStatus;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RequiredArgsConstructor
public class TicketRepositoryImpl implements TicketRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<Ticket> searchMyTickets(Long memberId, MyTicketSearchRequest condition) {
        QTicket ticket = QTicket.ticket;
        QBooking booking = QBooking.booking;
        QGame game = QGame.game;
        QTeam homeTeam = new QTeam("homeTeam");
        QTeam awayTeam = new QTeam("awayTeam");

        List<Ticket> content = queryFactory
                .selectFrom(ticket)
                .join(ticket.booking, booking).fetchJoin()
                .join(booking.game, game).fetchJoin()
                .join(game.homeTeam, homeTeam).fetchJoin()
                .join(game.awayTeam, awayTeam).fetchJoin()
                .join(booking.member).fetchJoin()
                .join(ticket.gameSeat).fetchJoin()
                .where(
                        memberIdEq(memberId),
                        teamEq(condition.getTeamId()),
                        dateEq(condition.getDate()),
                        statusEq(condition.getStatus())
                )
                .offset((long) condition.getPage() * condition.getSize())
                .limit(condition.getSize())
                .orderBy(orderBy(condition.getSortBy(), condition.getSortDir()))
                .fetch();

        Long total = queryFactory
                .select(ticket.count())
                .from(ticket)
                .join(ticket.booking, booking)
                .join(booking.game, game)
                .where(
                        memberIdEq(memberId),
                        teamEq(condition.getTeamId()),
                        dateEq(condition.getDate()),
                        statusEq(condition.getStatus())
                )
                .fetchOne();

        return new PageImpl<>(content, PageRequest.of(condition.getPage(), condition.getSize()), total == null ? 0 : total);
    }

    @Override
    public Page<Ticket> searchAdminTickets(AdminTicketSearchRequest condition) {
        QTicket ticket = QTicket.ticket;
        QBooking booking = QBooking.booking;
        QGame game = QGame.game;
        QTeam homeTeam = new QTeam("homeTeam");
        QTeam awayTeam = new QTeam("awayTeam");

        List<Ticket> content = queryFactory
                .selectFrom(ticket)
                .join(ticket.booking, booking).fetchJoin()
                .join(booking.game, game).fetchJoin()
                .join(game.homeTeam, homeTeam).fetchJoin()
                .join(game.awayTeam, awayTeam).fetchJoin()
                .join(booking.member).fetchJoin()
                .where(
                        teamEq(condition.getTeamId()),
                        dateEq(condition.getDate()),
                        statusEq(condition.getStatus())
                )
                .offset((long) condition.getPage() * condition.getSize())
                .limit(condition.getSize())
                .orderBy(orderBy(condition.getSortBy(), condition.getSortDir()))
                .fetch();

        Long total = queryFactory
                .select(ticket.count())
                .from(ticket)
                .join(ticket.booking, booking)
                .join(booking.game, game)
                .where(
                        teamEq(condition.getTeamId()),
                        dateEq(condition.getDate()),
                        statusEq(condition.getStatus())
                )
                .fetchOne();

        return new PageImpl<>(content, PageRequest.of(condition.getPage(), condition.getSize()), total == null ? 0 : total);
    }

    private BooleanExpression memberIdEq(Long memberId) {
        return memberId == null ? null : QBooking.booking.member.id.eq(memberId);
    }

    private BooleanExpression teamEq(Long teamId) {
        if (teamId == null) return null;
        return QGame.game.homeTeam.id.eq(teamId).or(QGame.game.awayTeam.id.eq(teamId));
    }

    private BooleanExpression dateEq(LocalDate date) {
        if (date == null) return null;
        return QGame.game.gameDateTime.between(date.atStartOfDay(), date.atTime(LocalTime.MAX));
    }

    private BooleanExpression statusEq(TicketStatus status) {
        return status == null ? null : QTicket.ticket.status.eq(status);
    }

    private OrderSpecifier<?> orderBy(String sortByParam, String sortDirParam) {
        String sortBy = sortByParam == null ? "createdAt" : sortByParam;
        String sortDir = sortDirParam == null ? "desc" : sortDirParam;
        boolean asc = "asc".equalsIgnoreCase(sortDir);

        if ("gameDateTime".equalsIgnoreCase(sortBy)) {
            return asc ? QGame.game.gameDateTime.asc() : QGame.game.gameDateTime.desc();
        }
        if ("ticketNumber".equalsIgnoreCase(sortBy)) {
            return asc ? QTicket.ticket.ticketNumber.asc() : QTicket.ticket.ticketNumber.desc();
        }
        if ("status".equalsIgnoreCase(sortBy)) {
            return asc ? QTicket.ticket.status.asc() : QTicket.ticket.status.desc();
        }
        return asc ? QTicket.ticket.createdAt.asc() : QTicket.ticket.createdAt.desc();
    }
}
