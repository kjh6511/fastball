package com.fastball.global.auth.controller;

import com.fastball.domain.member.entity.Member;
import com.fastball.domain.member.repository.MemberRepository;
import com.fastball.global.auth.dto.CustomUserDetails;
import com.fastball.global.auth.dto.request.LoginRequest;
import com.fastball.global.auth.dto.request.RefreshRequest;
import com.fastball.global.auth.dto.response.TokenResponse;
import com.fastball.global.auth.jwt.JwtTokenProvider;
import com.fastball.global.auth.refresh.RefreshTokenService;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@Tag(name = "Auth", description = "JWT 인증 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final MemberRepository memberRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final RefreshTokenService refreshTokenService;

    @Operation(summary = "로그인 (JWT 발급)", description = "아이디/비밀번호 인증 후 Access/Refresh 토큰을 JSON으로 발급합니다.")
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<TokenResponse>> login(@RequestBody LoginRequest loginRequest, HttpServletRequest request) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getLoginId(), loginRequest.getPassword())
            );

            CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

            Member member = memberRepository.findById(userDetails.getId())
                    .orElseThrow(() -> new BusinessException(ErrorCode.ENTITY_NOT_FOUND));

            // 운영/감사 로그 (이미 네 도메인에 있음)
            member.updateLoginInfo(request.getRemoteAddr());

            String role = member.getRole().name();
            String accessToken = jwtTokenProvider.createAccessToken(member.getId(), member.getLoginId(), role);
            String refreshToken = jwtTokenProvider.createRefreshToken(member.getId(), member.getLoginId(), role);

            // deviceId: 프론트가 보관해서 refresh 요청 때 같이 보냄
            String deviceId = UUID.randomUUID().toString();

            // ✅ refresh 저장 (해시 저장 + TTL)
            refreshTokenService.save(member.getId(), deviceId, refreshToken, jwtTokenProvider.getRefreshTtlSeconds());

            TokenResponse body = TokenResponse.of(accessToken, refreshToken, deviceId, jwtTokenProvider.getAccessTtlSeconds());
            return ResponseEntity.ok(ApiResponse.success(body));

        } catch (BadCredentialsException e) {
            throw new BusinessException(ErrorCode.LOGIN_FAILED);
        }
    }

    @Operation(summary = "토큰 재발급 (Rotation)", description = "Refresh 토큰을 검증하고 새 Access/Refresh로 교체합니다.")
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<TokenResponse>> refresh(@RequestBody RefreshRequest requestBody) {
        Long memberId = jwtTokenProvider.extractMemberId(requestBody.refreshToken());
        String loginId = jwtTokenProvider.extractLoginId(requestBody.refreshToken());
        String role = jwtTokenProvider.extractRole(requestBody.refreshToken());

        // ✅ 기존 refresh 검증
        refreshTokenService.validateOrThrow(memberId, requestBody.deviceId(), requestBody.refreshToken());

        // ✅ Rotation: 기존 refresh 폐기
        refreshTokenService.delete(memberId, requestBody.deviceId());

        // ✅ 새 토큰 발급
        String newAccess = jwtTokenProvider.createAccessToken(memberId, loginId, role);
        String newRefresh = jwtTokenProvider.createRefreshToken(memberId, loginId, role);

        // ✅ 새 refresh 저장
        refreshTokenService.save(memberId, requestBody.deviceId(), newRefresh, jwtTokenProvider.getRefreshTtlSeconds());

        TokenResponse body = TokenResponse.of(newAccess, newRefresh, requestBody.deviceId(), jwtTokenProvider.getAccessTtlSeconds());
        return ResponseEntity.ok(ApiResponse.success(body));
    }

    @Operation(summary = "로그아웃", description = "Refresh 토큰을 폐기하여 재발급을 차단합니다.")
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logout(@RequestBody RefreshRequest requestBody) {
        Long memberId = jwtTokenProvider.extractMemberId(requestBody.refreshToken());
        refreshTokenService.delete(memberId, requestBody.deviceId());
        return ResponseEntity.ok(ApiResponse.success("로그아웃 되었습니다."));
    }
}
