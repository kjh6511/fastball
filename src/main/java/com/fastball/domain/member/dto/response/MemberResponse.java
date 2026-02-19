package com.fastball.domain.member.dto.response;

import com.fastball.domain.member.entity.Member;
import com.fastball.domain.member.entity.enums.UserRole;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "회원 정보 응답")
public class MemberResponse {

    @Schema(description = "회원 고유 식별자", example = "1")
    private Long id;

    @Schema(description = "고유 회원 번호", example = "FB-20260208-001")
    private String memberNo;

    @Schema(description = "로그인 ID", example = "admin")
    private String loginId;

    @Schema(description = "이름", example = "관리자")
    private String name;

    @Schema(description = "닉네임", example = "강속구마스터")
    private String nickname;

    @Schema(description = "이메일", example = "admin@fastball.com")
    private String email;

    @Schema(description = "사용자 권한", example = "ROLE_ADMIN")
    private UserRole role;

    @Schema(description = "선호 구단명", example = "LG 트윈스")
    private String favoriteTeamName;

    /**
     * Entity -> DTO 변환을 위한 정적 팩토리 메서드
     */
    public static MemberResponse from(Member member) {
        return MemberResponse.builder()
                .id(member.getId())
                .memberNo(member.getMemberNo())
                .loginId(member.getLoginId())
                .name(member.getName())
                .nickname(member.getNickname())
                .email(member.getEmail())
                .role(member.getRole())
                .favoriteTeamName(member.getTeam() != null ? member.getTeam().getName() : "없음")
                .build();
    }
}