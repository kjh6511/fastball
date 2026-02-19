package com.fastball.domain.member.entity;

import com.fastball.domain.member.entity.enums.Gender;
import com.fastball.domain.member.entity.enums.MemberStatus;
import com.fastball.domain.member.entity.enums.UserRole;
import com.fastball.domain.team.entity.Team;
import com.fastball.global.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Schema(description = "회원 엔티티")
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Member extends BaseEntity {

    @Schema(description = "회원 PK", example = "1")
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Schema(description = "회원 고유 번호 (시스템 생성)", example = "FB-20240215-AB123")
    @Column(unique = true, nullable = false)
    private String memberNo;

    @Schema(description = "로그인 아이디", example = "fastball_user")
    @Column(unique = true, nullable = false)
    private String loginId;

    @Schema(description = "이메일", example = "user@fastball.com")
    @Column(unique = true)
    private String email;

    @Schema(description = "비밀번호 (암호화 저장)", hidden = true)
    private String password;

    @Schema(description = "이름", example = "홍길동")
    private String name;

    @Schema(description = "닉네임", example = "야구왕")
    private String nickname;

    @Schema(description = "전화번호", example = "010-1234-5678")
    private String phoneNumber;

    @Schema(description = "주소", example = "서울특별시 송파구")
    private String address;

    @Schema(description = "생년월일", example = "1995-03-01")
    private LocalDate birthDate;

    @Schema(description = "성별", example = "MALE")
    @Enumerated(EnumType.STRING)
    private Gender gender;

    @Schema(description = "응원 구단")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "team_id")
    private Team team;

    @Schema(description = "회원 권한", example = "USER")
    @Enumerated(EnumType.STRING)
    private UserRole role;

    @Schema(description = "회원 상태", example = "ACTIVE")
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MemberStatus status = MemberStatus.ACTIVE;

    @Schema(description = "최근 로그인 시간", example = "2024-02-15T14:30:00")
    private LocalDateTime lastLoginAt;

    @Schema(description = "최근 로그인 IP", example = "127.0.0.1")
    private String lastLoginIp;

    /**
     * 로그인 성공 시 호출
     */
    public void updateLoginInfo(String ip) {
        this.lastLoginAt = LocalDateTime.now();
        this.lastLoginIp = ip;
    }
}
