package com.fastball.domain.team.repository;

import com.fastball.domain.team.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TeamRepository extends JpaRepository<Team, Long>, TeamRepositoryCustom {
    boolean existsByNameOrShortName(String name, String shortName);
    boolean existsByName(String name);
    boolean existsByShortName(String shortName);
    boolean existsByNameAndIdNot(String name, Long id);
    boolean existsByShortNameAndIdNot(String shortName, Long id);
}
