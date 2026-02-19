package com.fastball.domain.member.entity.enums;

import com.fastball.global.common.enums.EnumModel;

public enum MemberStatus implements EnumModel {
    ACTIVE("활동"),
    STOP("정지"),
    WITHDRAWN("탈퇴");

    private final String value;
    MemberStatus(String value){this.value = value;};

    @Override
    public String getKey() {
        return name();
    }
    @Override
    public String getValue(){
        return value;
    }
}
