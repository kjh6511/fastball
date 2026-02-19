package com.fastball.domain.stadium.repository;

import com.fastball.domain.admin.stadium.dto.AdminStadiumSearchRequest;
import com.fastball.domain.stadium.entity.Stadium;
import org.springframework.data.domain.Page;

public interface StadiumRepositoryCustom {
    Page<Stadium> searchStadiums(AdminStadiumSearchRequest condition);
}
