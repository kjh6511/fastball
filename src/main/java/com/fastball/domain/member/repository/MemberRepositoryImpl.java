package com.fastball.domain.member.repository;

import com.fastball.domain.admin.member.dto.AdminMemberSearchRequest;
import com.fastball.domain.member.entity.Member;
import com.fastball.domain.member.entity.QMember;
import com.fastball.domain.member.entity.enums.MemberStatus;
import com.fastball.domain.member.entity.enums.UserRole;
import com.querydsl.core.types.dsl.BooleanExpression;
import com.querydsl.jpa.impl.JPAQueryFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;

import java.time.LocalDateTime;
import java.util.List;

@RequiredArgsConstructor
public class MemberRepositoryImpl implements MemberRepositoryCustom {

    private final JPAQueryFactory queryFactory;

    @Override
    public Page<Member> searchMember(AdminMemberSearchRequest condition) {
        QMember member = QMember.member;

        List<Member> content = queryFactory
                .selectFrom(member)
                .where(
                        keywordContains(condition.getKeyword()),
                        statusEq(condition.getStatus()),
                        roleEq(condition.getRole()),
                        joinedBetween(condition.getJoinedFrom(), condition.getJoinedTo())
                )
                .offset(condition.getPage() * condition.getSize())
                .limit(condition.getSize())
                .orderBy(member.createdAt.desc())
                .fetch();

        Long total = queryFactory
                .select(member.count())
                .from(member)
                .where(
                        keywordContains(condition.getKeyword()),
                        statusEq(condition.getStatus()),
                        roleEq(condition.getRole()),
                        joinedBetween(condition.getJoinedFrom(), condition.getJoinedTo())
                )
                .fetchOne();

        return new PageImpl<>(content, condition.getPageable(), total == null ? 0 : total);
    }

    private BooleanExpression keywordContains(String keyword) {
        if (keyword == null || keyword.isBlank()) return null;
        return QMember.member.loginId.containsIgnoreCase(keyword)
                .or(QMember.member.email.containsIgnoreCase(keyword))
                .or(QMember.member.name.containsIgnoreCase(keyword));
    }

    private BooleanExpression statusEq(MemberStatus status) {
        return status == null ? null : QMember.member.status.eq(status);
    }

    private BooleanExpression roleEq(UserRole role) {
        return role == null ? null : QMember.member.role.eq(role);
    }

    private BooleanExpression joinedBetween(LocalDateTime from, LocalDateTime to) {
        if (from == null && to == null) return null;
        if (from != null && to != null) return QMember.member.createdAt.between(from, to);
        if (from != null) return QMember.member.createdAt.goe(from);
        return QMember.member.createdAt.loe(to);
    }
}
