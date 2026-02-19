package com.fastball.domain.team.repository;

import com.fastball.domain.admin.team.dto.AdminTeamSearchRequest;
import com.fastball.domain.stadium.entity.QStadium;
import com.fastball.domain.team.entity.QTeam;
import com.fastball.domain.team.entity.Team;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;

import java.util.List;

@RequiredArgsConstructor
public class TeamRepositoryImpl implements TeamRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<Team> search(AdminTeamSearchRequest condition) {
        QTeam team = QTeam.team;
        QStadium stadium = QStadium.stadium;

        List<Team> content = queryFactory
                .selectFrom(team)
                .leftJoin(team.homeStadium, stadium).fetchJoin()
                .where(
                        keywordContains(condition.getKeyword()),
                        stadiumIdEq(condition.getStadiumId()),
                        hasMembershipEq(condition.getHasMembership())
                )
                .offset((long) condition.getPage() * condition.getSize())
                .limit(condition.getSize())
                .orderBy(orderBy(condition))
                .fetch();

        Long total = queryFactory
                .select(team.count())
                .from(team)
                .leftJoin(team.homeStadium, stadium)
                .where(
                        keywordContains(condition.getKeyword()),
                        stadiumIdEq(condition.getStadiumId()),
                        hasMembershipEq(condition.getHasMembership())
                )
                .fetchOne();

        return new PageImpl<>(content, condition.getPageable(), total == null ? 0 : total);
    }

    private BooleanExpression keywordContains(String keyword) {
        if (keyword == null || keyword.isBlank()) return null;
        return QTeam.team.name.containsIgnoreCase(keyword)
                .or(QTeam.team.shortName.containsIgnoreCase(keyword))
                .or(QStadium.stadium.name.containsIgnoreCase(keyword));
    }

    private BooleanExpression stadiumIdEq(Long stadiumId) {
        return stadiumId == null ? null : QTeam.team.homeStadium.id.eq(stadiumId);
    }

    private BooleanExpression hasMembershipEq(Boolean hasMembership) {
        return hasMembership == null ? null : QTeam.team.hasMembership.eq(hasMembership);
    }

    private OrderSpecifier<?> orderBy(AdminTeamSearchRequest condition) {
        String sortBy = condition.getSortBy() == null ? "createdAt" : condition.getSortBy();
        String sortDir = condition.getSortDir() == null ? "desc" : condition.getSortDir();
        boolean asc = "asc".equalsIgnoreCase(sortDir);

        if ("name".equalsIgnoreCase(sortBy)) {
            return asc ? QTeam.team.name.asc() : QTeam.team.name.desc();
        }
        if ("shortName".equalsIgnoreCase(sortBy)) {
            return asc ? QTeam.team.shortName.asc() : QTeam.team.shortName.desc();
        }
        if ("stadiumName".equalsIgnoreCase(sortBy)) {
            return asc ? QStadium.stadium.name.asc() : QStadium.stadium.name.desc();
        }
        return asc ? QTeam.team.createdAt.asc() : QTeam.team.createdAt.desc();
    }
}
