package com.fastball.domain.member.entity.enums;

import com.fastball.global.common.enums.EnumModel;

public enum UserRole implements EnumModel {
    USER("회원"),
    ADMIN("관리자");

    private final String value;
    UserRole(String value){this.value = value;};

    @Override
    public String getKey() {
        return name();
    }
    @Override
    public String getValue(){
        return value;
    }
}
