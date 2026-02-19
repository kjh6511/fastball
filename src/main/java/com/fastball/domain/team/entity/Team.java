package com.fastball.domain.team.entity;

import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.global.common.entity.BaseEntity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;

@Schema(description = "구단 정보")
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Team extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Schema(description = "구단명", example = "LG 트윈스")
    private String name;

    @Schema(description = "구단 약칭", example = "LG")
    private String shortName;

    private String logoUrl;   // 팀 로고 이미지 경로

    @Schema(description = "홈구장")
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "home_stadium_id")
    private Stadium homeStadium;


    // 팀별 선예매 정책 등을 위한 필드 추가 가능
    private boolean hasMembership;

    public void updateInfo(String name, String shortName, Stadium homeStadium) {
        this.name = name;
        this.shortName = shortName;
        this.homeStadium = homeStadium;
    }

    public void updateLogoUrl(String logoUrl) {
        this.logoUrl = logoUrl;
    }
}
