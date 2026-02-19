package com.fastball.domain.member.repository;

import com.fastball.domain.admin.member.dto.AdminMemberSearchRequest;
import com.fastball.domain.member.entity.Member;
import org.springframework.data.domain.Page;

public interface MemberRepositoryCustom {
    Page<Member> searchMember(AdminMemberSearchRequest condition);
}
