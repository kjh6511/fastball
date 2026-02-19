package com.fastball.domain.stadium.entity;

import com.fastball.global.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class SeatPolicy extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stadium_id", nullable = false)
    private Stadium stadium;

    private String zone;        // 1루 응원석
    private String startRow;    // A
    private String endRow;      // D
    private int startNumber;    // 1
    private int endNumber;      // 20
    private String grade;       // A, B, VIP 등
    private int basePrice;

}

