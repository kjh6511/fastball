package com.fastball.global.error;

import lombok.Getter;

@Getter
public class BusinessException extends RuntimeException {
    private final ErrorCode errorCode;
    private String customMessage; // 커스텀 메시지 저장용

    public BusinessException(ErrorCode errorCode) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
    }

    // 상황에 따라 메시지만 바꾸고 싶을 때 사용
    public BusinessException(ErrorCode errorCode, String customMessage) {
        super(customMessage);
        this.errorCode = errorCode;
        this.customMessage = customMessage;
    }

    public String getMessage() {
        return customMessage != null ? customMessage : errorCode.getMessage();
    }
}