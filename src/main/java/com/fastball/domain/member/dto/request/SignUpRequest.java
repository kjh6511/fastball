package com.fastball.domain.member.dto.request;

import com.fastball.domain.member.entity.Member;
import com.fastball.domain.member.entity.enums.Gender;
import com.fastball.domain.member.entity.enums.MemberStatus;
import com.fastball.domain.member.entity.enums.UserRole;
import com.fastball.domain.team.entity.Team;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Schema(description = "회원가입 요청 DTO")
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SignUpRequest {

    @NotBlank(message = "아이디는 필수입니다.")
    @Size(min = 4, max = 20, message = "아이디는 4~20자여야 합니다.")
    @Pattern(
            regexp = "^[a-zA-Z0-9_]+$",
            message = "아이디는 영문, 숫자, 언더바(_)만 사용할 수 있습니다."
    )
    @Schema(description = "로그인용 아이디", example = "fastball_fan")
    private String loginId;

    @NotBlank(message = "비밀번호는 필수입니다.")
    @Size(min = 4, message = "비밀번호는 최소 4자리 이상이어야 합니다.")
    private String password;

    @NotBlank(message = "이메일은 필수입니다.")
    @Email(message = "이메일 형식이 올바르지 않습니다.")
    @Schema(description = "이메일 주소", example = "test@example.com")
    private String email;

    @NotBlank(message = "이름은 필수입니다.")
    @Size(max = 30, message = "이름은 30자를 초과할 수 없습니다.")
    @Schema(description = "이름", example = "홍길동")
    private String name;

    @Size(max = 20, message = "닉네임은 20자를 초과할 수 없습니다.")
    @Schema(description = "닉네임", example = "홈런왕")
    private String nickname;

    @Schema(description = "전화번호", example = "010-1234-5678")
    private String phoneNumber;

    @Size(max = 100, message = "주소는 100자를 초과할 수 없습니다.")
    @Schema(description = "주소", example = "서울시 송파구 잠실동")
    private String address;

    @Past(message = "생년월일은 과거 날짜여야 합니다.")
    @Schema(description = "생년월일", example = "1995-05-05")
    private LocalDate birthDate;

    @Schema(description = "성별", example = "MALE")
    private Gender gender;

    @Schema(description = "응원 팀 ID", example = "1")
    private Long teamId;

    public Member toEntity(String memberNo, String encodedPassword, Team team) {
        return Member.builder()
                .memberNo(memberNo)
                .loginId(loginId)
                .password(encodedPassword)
                .email(email)
                .name(name)
                .nickname(nickname)
                .phoneNumber(phoneNumber)
                .address(address)
                .birthDate(birthDate)
                .gender(gender)
                .team(team)
                .role(UserRole.USER)
                .status(MemberStatus.ACTIVE)
                .build();
    }
}
