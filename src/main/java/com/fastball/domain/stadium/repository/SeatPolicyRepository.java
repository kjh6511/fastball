package com.fastball.domain.stadium.repository;

import com.fastball.domain.stadium.entity.SeatPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface SeatPolicyRepository extends JpaRepository<SeatPolicy, Long> {
    List<SeatPolicy> findByStadiumId(Long stadiumId);

    @Query("select sp from SeatPolicy sp join fetch sp.stadium where sp.stadium.id in :stadiumIds")
    List<SeatPolicy> findByStadiumIdIn(@Param("stadiumIds") List<Long> stadiumIds);
}
