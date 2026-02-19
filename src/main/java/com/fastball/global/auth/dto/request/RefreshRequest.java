package com.fastball.global.auth.dto.request;

public record RefreshRequest(
        String deviceId,
        String refreshToken
) {}
