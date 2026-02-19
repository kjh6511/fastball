package com.fastball.global.auth.dto;

import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.util.Collection;

@Getter
public class CustomUserDetails extends User {

    private final Long id;
    private final String loginId;
    public CustomUserDetails(Long id, String loginId, String password, Collection<? extends GrantedAuthority> authorities) {
        super(loginId, password, authorities);
        this.id = id;
        this.loginId = loginId;
    }
}
