package com.fastball.global.auth.jwt;

import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Component
public class JwtTokenProvider {

    private final SecretKey key;
    private final long accessTtlSeconds;
    private final long refreshTtlSeconds;

    public JwtTokenProvider(
            @Value("${jwt.secret}") String secret,
            @Value("${jwt.access-ttl-seconds}") long accessTtlSeconds,
            @Value("${jwt.refresh-ttl-seconds}") long refreshTtlSeconds
    ) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.accessTtlSeconds = accessTtlSeconds;
        this.refreshTtlSeconds = refreshTtlSeconds;
    }

    public long getAccessTtlSeconds() {
        return accessTtlSeconds;
    }

    public long getRefreshTtlSeconds() {
        return refreshTtlSeconds;
    }

    public String createAccessToken(Long memberId, String loginId, String role) {
        return createToken(memberId, loginId, role, accessTtlSeconds);
    }

    public String createRefreshToken(Long memberId, String loginId, String role) {
        return createToken(memberId, loginId, role, refreshTtlSeconds);
    }

    private String createToken(Long memberId, String loginId, String role, long ttlSeconds) {
        Instant now = Instant.now();
        Instant exp = now.plusSeconds(ttlSeconds);

        return Jwts.builder()
                .subject(loginId)                 // loginId
                .claim("mid", memberId)           // memberId
                .claim("role", role)              // USER/ADMIN
                .issuedAt(Date.from(now))
                .expiration(Date.from(exp))
                .signWith(key)
                .compact();
    }

    public Claims parseClaims(String token) {
        try {
            return Jwts.parser()
                    .verifyWith(key)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
        } catch (ExpiredJwtException e) {
            throw new BusinessException(ErrorCode.EXPIRED_TOKEN);
        } catch (JwtException | IllegalArgumentException e) {
            throw new BusinessException(ErrorCode.INVALID_TOKEN);
        }
    }

    public Long extractMemberId(String token) {
        Claims claims = parseClaims(token);
        Object mid = claims.get("mid");
        if (mid instanceof Integer i) return i.longValue();
        if (mid instanceof Long l) return l;
        return Long.parseLong(String.valueOf(mid));
    }

    public String extractLoginId(String token) {
        return parseClaims(token).getSubject();
    }

    public String extractRole(String token) {
        return String.valueOf(parseClaims(token).get("role"));
    }
}
