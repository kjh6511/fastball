package com.fastball.global.auth.jwt;

import com.fastball.global.auth.service.CustomUserDetailsService;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;
    private final CustomUserDetailsService customUserDetailsService;

    public JwtAuthenticationFilter(JwtTokenProvider jwtTokenProvider, CustomUserDetailsService customUserDetailsService) {
        this.jwtTokenProvider = jwtTokenProvider;
        this.customUserDetailsService = customUserDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);

            try {
                String loginId = jwtTokenProvider.extractLoginId(token);

                //DB에서 사용자 로드 → MemberStatus 체크까지 여기서 같이 됨
                UserDetails userDetails = customUserDetailsService.loadUserByUsername(loginId);

                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());

                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (BusinessException e) {
                // 토큰 관련 에러는 여기서 그냥 흘려보내고,
                // 접근이 필요한 API에서 401/403 처리되게 두는 게 일반적
                // (원하면 여기서 response에 에러를 직접 써도 됨)
                // 지금은 간단하게 컨텍스트만 비움
                SecurityContextHolder.clearContext();

                // refresh endpoint에서는 access 토큰이 없어도 되니까 그냥 통과
                // (보안상 엄격히 막고 싶으면 여기서 즉시 응답 종료)
            }
        }

        filterChain.doFilter(request, response);
    }
}
