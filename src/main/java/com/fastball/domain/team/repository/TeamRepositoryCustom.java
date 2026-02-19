package com.fastball.domain.team.repository;

import com.fastball.domain.admin.team.dto.AdminTeamSearchRequest;
import com.fastball.domain.team.entity.Team;
import org.springframework.data.domain.Page;

public interface TeamRepositoryCustom {
    Page<Team> search(AdminTeamSearchRequest condition);
}
