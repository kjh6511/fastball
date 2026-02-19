package com.fastball.domain.team.controller;

import com.fastball.domain.team.dto.response.TeamListResponse;
import com.fastball.domain.team.service.TeamService;
import com.fastball.global.common.dto.response.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Team", description = "구단 조회 API")
@RestController
@RequestMapping("/teams")
@RequiredArgsConstructor
public class TeamController {

    private final TeamService teamService;

    @Operation(summary = "구단 목록 조회")
    @GetMapping
    public ResponseEntity<ApiResponse<List<TeamListResponse>>> getTeams() {
        return ResponseEntity.ok(ApiResponse.success(teamService.getTeams()));
    }
}

