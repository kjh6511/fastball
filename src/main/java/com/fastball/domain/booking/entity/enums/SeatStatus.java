package com.fastball.domain.booking.entity.enums;

import com.fastball.global.common.enums.EnumModel;

public enum SeatStatus implements EnumModel {
    AVAILABLE("예매가능"),
    PENDING("결제 진행 중"), // 찜한 상태
    SOLD("판매 완료"),      // 결제까지 끝난 상태
    DISABLED("사용 불가");   // 시설 파손이나 방역 등으로 비워둔 상태

    private final String value;
    SeatStatus(String value){this.value = value;};

    @Override
    public String getKey() {
        return name();
    }
    @Override
    public String getValue(){
        return value;
    }
}
