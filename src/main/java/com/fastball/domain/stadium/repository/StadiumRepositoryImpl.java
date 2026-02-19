package com.fastball.domain.stadium.repository;

import com.fastball.domain.admin.stadium.dto.AdminStadiumSearchRequest;
import com.fastball.domain.stadium.entity.QStadium;
import com.fastball.domain.stadium.entity.Stadium;
import com.querydsl.core.types.OrderSpecifier;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;

import java.util.List;

@RequiredArgsConstructor
public class StadiumRepositoryImpl implements StadiumRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<Stadium> searchStadiums(AdminStadiumSearchRequest condition) {
        QStadium stadium = QStadium.stadium;

        List<Stadium> content = queryFactory
                .selectFrom(stadium)
                .where(keywordContains(condition.getKeyword()))
                .offset((long) condition.getPage() * condition.getSize())
                .limit(condition.getSize())
                .orderBy(orderBy(condition))
                .fetch();

        Long total = queryFactory
                .select(stadium.count())
                .from(stadium)
                .where(keywordContains(condition.getKeyword()))
                .fetchOne();

        return new PageImpl<>(content, condition.getPageable(), total == null ? 0 : total);
    }

    private BooleanExpression keywordContains(String keyword) {
        if (keyword == null || keyword.isBlank()) return null;
        return QStadium.stadium.name.containsIgnoreCase(keyword)
                .or(QStadium.stadium.location.containsIgnoreCase(keyword));
    }

    private OrderSpecifier<?> orderBy(AdminStadiumSearchRequest condition) {
        String sortBy = condition.getSortBy() == null ? "createdAt" : condition.getSortBy();
        String sortDir = condition.getSortDir() == null ? "desc" : condition.getSortDir();

        boolean asc = "asc".equalsIgnoreCase(sortDir);

        if ("name".equalsIgnoreCase(sortBy)) {
            return asc ? QStadium.stadium.name.asc() : QStadium.stadium.name.desc();
        }

        return asc ? QStadium.stadium.createdAt.asc() : QStadium.stadium.createdAt.desc();
    }
}
