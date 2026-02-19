package com.fastball.domain.member.entity.enums;

import com.fastball.global.common.enums.EnumModel;

public enum Gender implements EnumModel {
    MALE("남성"),
    FEMALE("여성");

    private final String value;
    Gender(String value){this.value = value;};

    @Override
    public String getKey() {
        return name();
    }
    @Override
    public String getValue(){
        return value;
    }
}
