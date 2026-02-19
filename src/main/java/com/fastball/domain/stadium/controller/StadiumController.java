package com.fastball.domain.stadium.controller;

import com.fastball.domain.stadium.dto.response.StadiumListResponse;
import com.fastball.domain.stadium.dto.response.StadiumOptionResponse;
import com.fastball.domain.stadium.service.StadiumService;
import com.fastball.global.common.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Stadium", description = "야구장 조회 API")
@RestController
@RequestMapping("/stadiums")
@RequiredArgsConstructor
public class StadiumController {

    private final StadiumService stadiumService;

    @Operation(summary = "야구장 + 좌석 정책 목록 조회")
    @GetMapping
    public ResponseEntity<ApiResponse<List<StadiumListResponse>>> getStadiums() {
        return ResponseEntity.ok(ApiResponse.success(stadiumService.getStadiums()));
    }

    @Operation(summary = "야구장 선택용 목록 조회")
    @GetMapping("/options")
    public ResponseEntity<ApiResponse<List<StadiumOptionResponse>>> getStadiumOptions() {
        return ResponseEntity.ok(ApiResponse.success(stadiumService.getStadiumOptions()));
    }
}
