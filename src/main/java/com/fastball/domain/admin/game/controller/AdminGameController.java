package com.fastball.domain.admin.game.controller;

import com.fastball.domain.admin.game.dto.AdminGameSearchRequest;
import com.fastball.domain.admin.game.dto.AdminGameStatusUpdateRequest;
import com.fastball.domain.game.dto.request.GameCreateRequest;
import com.fastball.domain.game.dto.response.AdminGameListResponse;
import com.fastball.domain.game.dto.response.GameScheduleUploadResult;
import com.fastball.domain.game.service.GameScheduleParser;
import com.fastball.domain.game.service.GameService;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.common.dto.response.CommonPageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springdoc.core.annotations.ParameterObject;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@Tag(name = "Admin Game", description = "관리자 경기 관리 API")
@RestController
@RequestMapping("/admin/games")
@RequiredArgsConstructor
public class AdminGameController {

    private final GameService gameService;
    private final GameScheduleParser gameScheduleParser;

    @Operation(summary = "경기 목록 조회 (관리자, 페이징)")
    @GetMapping
    public ResponseEntity<ApiResponse<CommonPageResponse<AdminGameListResponse>>> getAdminGames(
            @ParameterObject AdminGameSearchRequest condition
    ) {
        return ResponseEntity.ok(ApiResponse.success(gameService.getAdminGameList(condition)));
    }

    @Operation(summary = "경기 수동 등록")
    @PostMapping
    public ResponseEntity<ApiResponse<Void>> createGame(@RequestBody GameCreateRequest request) {
        gameService.createGame(request);
        return ResponseEntity.ok(ApiResponse.successMessage("경기가 등록되었습니다."));
    }

    @Operation(summary = "경기 일정 파일 업로드")
    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<GameScheduleUploadResult>> uploadSchedule(
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        try (XWPFDocument document = new XWPFDocument(file.getInputStream())) {
            GameScheduleUploadResult result = gameScheduleParser.parseDocxSchedule(document);
            return ResponseEntity.ok(ApiResponse.success(result));
        }
    }

    @Operation(summary = "경기 상태 변경", description = "경기의 상태를 변경합니다. (예: BEFORE -> PROCEEDING)")
    @PatchMapping("/{gameId}/status")
    public ResponseEntity<ApiResponse<Void>> changeStatus(
            @PathVariable("gameId") Long gameId,
            @Valid @RequestBody AdminGameStatusUpdateRequest request
    ) {
        gameService.changeGameStatus(gameId, request.getStatus());
        return ResponseEntity.ok(ApiResponse.successMessage("상태가 변경되었습니다."));
    }

}
