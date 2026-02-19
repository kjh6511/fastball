package com.fastball.domain.booking.entity.enums;

import com.fastball.global.common.enums.EnumModel;

public enum BookingStatus implements EnumModel {

    HOLDING("좌석 선점 중"),
    PAID("결제 완료"),
    CANCELLED("취소"),
    EXPIRED("선점 만료"),
    FAILED("결제 실패");

    private final String value;

    BookingStatus(String value) {
        this.value = value;
    }

    @Override
    public String getKey() {
        return name();
    }

    @Override
    public String getValue() {
        return value;
    }
}

