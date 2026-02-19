package com.fastball.domain.ticket.entity.enums;

import com.fastball.global.common.enums.EnumModel;

public enum TicketStatus implements EnumModel {
    ISSUED("발권"),
    CANCELLED("취소"),
    USED("사용");

    private final String value;

    TicketStatus(String value) {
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

