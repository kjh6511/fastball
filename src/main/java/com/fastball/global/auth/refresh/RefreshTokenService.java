package com.fastball.global.auth.refresh;

import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.util.Base64;

@Service
@RequiredArgsConstructor
public class RefreshTokenService {

    private final StringRedisTemplate redisTemplate;

    public void save(Long memberId, String deviceId, String refreshToken, long refreshTtlSeconds) {
        redisTemplate.opsForValue().set(key(memberId, deviceId), sha256(refreshToken), Duration.ofSeconds(refreshTtlSeconds));
    }

    public void validateOrThrow(Long memberId, String deviceId, String refreshToken) {
        String saved = redisTemplate.opsForValue().get(key(memberId, deviceId));
        if (saved == null) throw new BusinessException(ErrorCode.EXPIRED_REFRESH_TOKEN);
        if (!saved.equals(sha256(refreshToken))) throw new BusinessException(ErrorCode.INVALID_REFRESH_TOKEN);
    }

    public void delete(Long memberId, String deviceId) {
        redisTemplate.delete(key(memberId, deviceId));
    }

    private String key(Long memberId, String deviceId) {
        return "rt:" + memberId + ":" + deviceId;
    }

    private String sha256(String raw) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(raw.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(digest);
        } catch (Exception e) {
            throw new IllegalStateException(e);
        }
    }
}
