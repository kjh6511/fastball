package com.fastball.domain.member.controller;

import com.fastball.domain.member.dto.request.SignUpRequest;
import com.fastball.domain.member.dto.response.MemberResponse;
import com.fastball.domain.member.service.MemberService;
import com.fastball.global.auth.dto.CustomUserDetails;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.error.ErrorCode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Member", description = "회원 API")
@RestController
@RequestMapping("/members")
@RequiredArgsConstructor
public class MemberController {

    private final MemberService memberService;

    @Operation(summary = "회원가입", description = "사용자 정보를 받아 회원가입 진행")
    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<Void>> signup(@RequestBody @Valid SignUpRequest request) {
        Long memberId = memberService.join(request);
       return ResponseEntity.ok(ApiResponse.successMessage("회원가입 성공! ID: " + memberId));
    }

    @Operation(summary = "내 정보 조회", description = "세션 정보를 바탕으로 현재 로그인한 사용자의 상세 정보를 가져옵니다.")
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<MemberResponse>> getMyInfo(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        // 1. 세션이 없으면(로그아웃 상태면) null이 들어옵니다.
        if (userDetails == null) {
            // 프론트에서 자연스럽게 "로그인 필요" 상태로 인식하도록 401 혹은 특정 에러 반환
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(ApiResponse.error(
                            ErrorCode.UNAUTHORIZED.getMessage(),
                            ErrorCode.UNAUTHORIZED.getCode()
                    ));
        }

        // 2. 서비스 호출하여 상세 정보(닉네임 포함) 조회
        MemberResponse response = memberService.findMemberResponseById(userDetails.getId());

        return ResponseEntity.ok(ApiResponse.success(response));
    }

    @Operation(summary = "아이디 중복 검사", description = "회원가입 시 사용할 로그인 아이디의 중복 여부를 검사합니다."
    )
    @GetMapping("/check/login-id")
    public ResponseEntity<ApiResponse<Void>> checkLoginId(
            @Parameter(description = "중복 검사할 로그인 아이디", example = "fastball_fan", required = true)
            @RequestParam("loginId") @NotBlank String loginId
    ) { memberService.validateLoginIdAvailable(loginId);
        return ResponseEntity.ok(ApiResponse.successMessage("사용 가능한 아이디입니다."));
    }

    @Operation(summary = "이메일 중복 검사", description = "회원가입 시 사용할 이메일의 중복 여부를 검사합니다."
    )
    @GetMapping("/check/email")
    public ResponseEntity<ApiResponse<Void>> checkEmail(
            @Parameter(
                    description = "중복 검사할 이메일 주소",
                    example = "test@example.com",
                    required = true
            )
            @RequestParam("email") @NotBlank String email
    ) {
        memberService.validateEmailAvailable(email);
        return ResponseEntity.ok(
                ApiResponse.successMessage("사용 가능한 이메일입니다.")
        );
    }
}


