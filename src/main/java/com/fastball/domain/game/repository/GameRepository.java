package com.fastball.domain.game.repository;

import com.fastball.domain.game.entity.Game;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.stadium.entity.Stadium;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

public interface GameRepository extends JpaRepository<Game,Long>, GameRepositoryCustom {
    boolean existsByStadiumAndGameDateTime(Stadium stadium, LocalDateTime gameTime);

    @Modifying(clearAutomatically = true)
    @Query("UPDATE Game g SET g.status = :targetStatus " +
            "WHERE g.gameDateTime <= :now " +
            "AND g.status = :currentStatus")
    int updateGameStatusToEnd(
            @Param("now") LocalDateTime now,
            @Param("currentStatus") GameStatus currentStatus,
            @Param("targetStatus") GameStatus targetStatus
    );

    @Query("select g.id from Game g where g.status = :status")
    List<Long> findGameIdsByStatus(@Param("status") GameStatus status);

    List<Game> findAllByStatusAndGameDateTimeBetween(
            GameStatus status,
            LocalDateTime start,
            LocalDateTime end
    );
}
