package com.fastball.domain.game.entity;

import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.domain.team.entity.Team;
import com.fastball.global.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Table(
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_game_stadium_datetime", columnNames = {"stadium_id", "game_date_time"})
        }
)
public class Game extends BaseEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "stadium_id")
    private Stadium stadium;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "home_team_id") // 홈팀 (Team 엔티티 참조)
    private Team homeTeam;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "away_team_id") // 원정팀 (Team 엔티티 참조)
    private Team awayTeam;

    private LocalDateTime gameDateTime;

    private LocalDateTime bookingOpenAt;

    @Enumerated(EnumType.STRING)
    private GameStatus status;

    public void changeStatus(GameStatus status) {
        this.status = status;
    }

    public void changeBookingOpenAt(LocalDateTime bookingOpenAt) {
        this.bookingOpenAt = bookingOpenAt;
    }
}
