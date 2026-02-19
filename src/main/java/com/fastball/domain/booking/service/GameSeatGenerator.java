package com.fastball.domain.booking.service;

import com.fastball.domain.game.entity.Game;
import com.fastball.domain.stadium.entity.SeatPolicy;
import com.fastball.domain.stadium.repository.SeatPolicyRepository;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class GameSeatGenerator {

    private final SeatPolicyRepository seatPolicyRepository;
    private final JdbcTemplate jdbcTemplate;

    //경기 + 예약 가능 좌석 생성
    public int generateForGame(Game game) {
        List<SeatPolicy> policies = seatPolicyRepository.findByStadiumId(game.getStadium().getId());
        if (policies == null || policies.isEmpty()) {
            throw new BusinessException(ErrorCode.SEAT_POLICY_NOT_FOUND);
        }

        String sql =
                "INSERT INTO game_seat " +
                        "(game_id, zone, seat_row, seat_number, grade, price, status, created_at, updated_at) " +
                        "VALUES (?, ?, ?, ?, ?, ?, 'AVAILABLE', NOW(), NOW())";

        List<Object[]> batchArgs = new ArrayList<>();

        for (SeatPolicy policy : policies) {
            char startRow = policy.getStartRow().charAt(0);
            char endRow = policy.getEndRow().charAt(0);
            for (char row = startRow; row <= endRow; row++) {
                for (int num = policy.getStartNumber(); num <= policy.getEndNumber(); num++) {
                    batchArgs.add(new Object[]{
                            game.getId(),
                            policy.getZone(),
                            String.valueOf(row),
                            num,
                            policy.getGrade(),
                            policy.getBasePrice()
                    });
                }
            }
        }

        jdbcTemplate.batchUpdate(sql, batchArgs);
        log.info("GameSeat 생성 완료 - gameId={}, count={}", game.getId(), batchArgs.size());
        return batchArgs.size();
    }
}

