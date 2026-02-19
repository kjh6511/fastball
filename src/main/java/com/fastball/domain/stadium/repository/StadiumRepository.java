package com.fastball.domain.stadium.repository;

import com.fastball.domain.stadium.entity.Stadium;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface StadiumRepository extends JpaRepository<Stadium,Long>, StadiumRepositoryCustom {
    @Query("select distinct s from Stadium s left join fetch s.seatPolicies")
    List<Stadium> findAllWithSeatPolicies();
}
