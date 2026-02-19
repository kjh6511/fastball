package com.fastball.domain.member.entity.enums;

import com.fastball.global.common.enums.EnumModel;

public enum MembershipType implements EnumModel {
    FREE("일반"),
    PREMIUM("선예매");

    private final String value;
    MembershipType(String value){this.value = value;};

    @Override
    public String getKey() {
        return name();
    }
    @Override
    public String getValue(){
        return value;
    }
}
