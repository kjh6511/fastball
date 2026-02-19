package com.fastball.global.auth.dto.response;

public record TokenResponse(
        String tokenType,
        String accessToken,
        String refreshToken,
        String deviceId,
        long expiresInSeconds
) {
    public static TokenResponse of(String accessToken, String refreshToken, String deviceId, long expiresInSeconds) {
        return new TokenResponse("Bearer", accessToken, refreshToken, deviceId, expiresInSeconds);
    }
}


