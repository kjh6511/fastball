package com.fastball.domain.stadium.entity;

import com.fastball.global.common.entity.BaseEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import lombok.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Stadium extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;     // 예: 잠실 야구장
    private String location; // 예: 서울

    @OneToMany(mappedBy = "stadium")
    @Builder.Default
    private List<SeatPolicy> seatPolicies = new ArrayList<>();
}
