package com.fastball.domain.admin.member.dto;

import com.fastball.domain.member.entity.enums.MemberStatus;
import com.fastball.domain.member.entity.enums.UserRole;
import com.fastball.global.common.dto.request.PageableSearchRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Getter
@Setter
@Schema(description = "관리자 회원 검색 조건")
public class AdminMemberSearchRequest extends PageableSearchRequest {

    @Schema(description = "검색어 (아이디/이메일/이름)")
    private String keyword;

    @Schema(description = "회원 상태", example = "ACTIVE")
    private MemberStatus status;

    @Schema(description = "회원 권한", example = "USER")
    private UserRole role;

    @Schema(description = "가입 시작일")
    private LocalDateTime joinedFrom;

    @Schema(description = "가입 종료일")
    private LocalDateTime joinedTo;
}

