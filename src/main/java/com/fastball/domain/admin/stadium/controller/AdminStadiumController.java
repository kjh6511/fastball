package com.fastball.domain.admin.stadium.controller;

import com.fastball.domain.admin.stadium.dto.AdminStadiumSearchRequest;
import com.fastball.domain.stadium.dto.request.StadiumCreateRequest;
import com.fastball.domain.stadium.dto.response.StadiumListResponse;
import com.fastball.domain.stadium.service.StadiumService;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.common.dto.response.CommonPageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Admin Stadium", description = "관리자: 야구장/좌석정의(SeatPolicy) 관리 API")
@RestController
@RequestMapping("/admin/stadiums")
@RequiredArgsConstructor
public class AdminStadiumController {

    private final StadiumService stadiumService;

    @Operation(summary = "야구장 목록 조회 (관리자, 페이징)")
    @GetMapping
    public ResponseEntity<ApiResponse<CommonPageResponse<StadiumListResponse>>> searchStadiums(
            @ModelAttribute AdminStadiumSearchRequest condition
    ) {
        return ResponseEntity.ok(ApiResponse.success(stadiumService.searchStadiums(condition)));
    }

    @Operation(summary = "야구장 + 좌석정의(SeatPolicy) 일괄 등록",
            description = "관리자가 야구장(이름, 위치)을 생성하면서, 해당 야구장의 좌석 '정의(생성 규칙)'를 함께 등록합니다.")
    @PostMapping
    public ResponseEntity<ApiResponse<Long>> createStadiumWithSeatPolicies(@Valid @RequestBody StadiumCreateRequest request) {
        Long stadiumId = stadiumService.registerStadiumWithSeatPolicies(request);
        return ResponseEntity.ok(ApiResponse.success(stadiumId));
    }
}
