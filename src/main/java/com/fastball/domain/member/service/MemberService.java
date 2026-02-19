package com.fastball.domain.member.service;

import com.fastball.domain.admin.member.dto.AdminMemberSearchRequest;
import com.fastball.domain.member.dto.request.SignUpRequest;
import com.fastball.domain.member.dto.response.MemberResponse;
import com.fastball.domain.member.entity.Member;
import com.fastball.domain.member.repository.MemberRepository;
import com.fastball.domain.team.entity.Team;
import com.fastball.domain.team.repository.TeamRepository;
import com.fastball.global.common.dto.response.CommonPageResponse;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MemberService {

    private final MemberRepository memberRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final TeamRepository teamRepository;

    @Transactional
    public Long join(SignUpRequest dto) {
        //가입 확인
        validateLoginIdAvailable(dto.getLoginId());
        validateEmailAvailable(dto.getEmail());
        //구단 조회
        Team team = null;
        if (dto.getTeamId() != null) {
            team = teamRepository.findById(dto.getTeamId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND, "구단을 찾을 수 없습니다."));
        }
        //비밀번호 암호화
        String encodedPassword = passwordEncoder.encode(dto.getPassword());
        //고유번호 생성
        Member member = dto.toEntity(generateMemberNo(),encodedPassword,team);
        memberRepository.save(member);

        return member.getId();
    }

    public MemberResponse findMemberResponseById(Long id) {
        Member member = memberRepository.findById(id)
                .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND));
        return MemberResponse.from(member);
    }

    public String generateMemberNo() {
        // 실무형 고유 번호 생성 (날짜 + 난수)
        return "FB-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
                + "-" + UUID.randomUUID().toString().substring(0, 5);
    }

    public void validateLoginIdAvailable(String loginId) {
        if (memberRepository.existsByLoginId(loginId)) {
            throw new BusinessException(ErrorCode.DUPLICATE_LOGIN_ID);
        }
    }

    public void validateEmailAvailable(String email) {
        if (memberRepository.existsByEmail(email)) {
            throw new BusinessException(ErrorCode.DUPLICATE_EMAIL);
        }
    }

    public CommonPageResponse<MemberResponse> searchMember(AdminMemberSearchRequest condition) {
        Page<Member> page = memberRepository.searchMember(condition);
        Page<MemberResponse> responsePage = page.map(MemberResponse::from);
        return new CommonPageResponse<>(responsePage);
    }

}
