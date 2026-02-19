package com.fastball.domain.game.controller;

import com.fastball.domain.game.dto.response.GameDetailResponse;
import com.fastball.domain.game.dto.request.GameSearchCondition;
import com.fastball.domain.game.dto.response.GameListResponse;
import com.fastball.domain.game.service.GameService;
import com.fastball.domain.booking.infra.SeatLockManager;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.common.dto.response.CommonPageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Game", description = "경기 관련 API")
@RestController
@RequestMapping("/games")
@RequiredArgsConstructor
public class GameController {

    private final GameService gameService;
    private final SeatLockManager seatLockManager;

    @Operation(summary = "경기 목록 조회",
            description = "경기 일정을 조회합니다.")
    @GetMapping
    public ResponseEntity<ApiResponse<CommonPageResponse<GameListResponse>>> getGames(
            @ParameterObject GameSearchCondition condition
    ) {
        return ResponseEntity.ok(ApiResponse.success(gameService.getGameList(condition)));
    }

    @Operation(summary = "경기 상세 정보 조회", description = "경기 기본 정보와 구역별 잔여석 요약을 조회합니다.")
    @GetMapping("/{gameId}")
    public ResponseEntity<ApiResponse<GameDetailResponse>> getGameDetail(
            @Parameter(description = "경기 ID", example = "1") @PathVariable("gameId") Long gameId) {
        return ResponseEntity.ok(ApiResponse.success(gameService.getGameDetail(gameId)));
    }

}
