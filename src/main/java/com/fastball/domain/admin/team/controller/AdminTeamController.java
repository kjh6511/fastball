package com.fastball.domain.admin.team.controller;

import com.fastball.domain.admin.team.dto.AdminTeamSearchRequest;
import com.fastball.domain.admin.team.dto.AdminTeamDuplicateCheckRequest;
import com.fastball.domain.team.dto.request.TeamRequest;
import com.fastball.domain.team.dto.response.TeamListResponse;
import com.fastball.domain.team.service.TeamService;
import com.fastball.global.common.dto.response.ApiResponse;
import com.fastball.global.common.dto.response.CommonPageResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Tag(name = "Admin Team", description = "관리자 구단 관리 API")
@RestController
@RequestMapping("/admin/teams")
@RequiredArgsConstructor
public class AdminTeamController {

    private final TeamService teamService;

    @Operation(summary = "구단 목록 조회 (관리자, 페이징)")
    @GetMapping
    public ResponseEntity<ApiResponse<CommonPageResponse<TeamListResponse>>> searchTeams(
            @ModelAttribute AdminTeamSearchRequest condition
    ) {
        return ResponseEntity.ok(ApiResponse.success(teamService.search(condition)));
    }

    @Operation(summary = "구단명/약칭 중복 검사")
    @GetMapping("/check/duplicate")
    public ResponseEntity<ApiResponse<Void>> checkDuplicate(
            @ModelAttribute AdminTeamDuplicateCheckRequest request
    ) {
        teamService.validateNameOrShortNameAvailable(request.getName(), request.getShortName());
        return ResponseEntity.ok(ApiResponse.successMessage("사용 가능한 구단명/약칭입니다."));
    }

    @Operation(summary = "구단 등록", description = "구단 정보를 등록하고 로고 파일을 업로드합니다.")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Long>> createTeam(
            @RequestPart("request") TeamRequest request,
            @RequestPart(value = "logo", required = false) MultipartFile logoFile
    ) {
        Long teamId = teamService.registerTeam(request, logoFile);
        return ResponseEntity.ok(ApiResponse.success(teamId));
    }

    @Operation(summary = "구단 수정", description = "구단 정보를 수정하고 로고 파일을 교체할 수 있습니다.")
    @PutMapping(value = "/{teamId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<Long>> updateTeam(
            @PathVariable("teamId") Long teamId,
            @RequestPart("request") TeamRequest request,
            @RequestPart(value = "logo", required = false) MultipartFile logoFile
    ) {
        Long updatedTeamId = teamService.updateTeam(teamId, request, logoFile);
        return ResponseEntity.ok(ApiResponse.success(updatedTeamId));
    }
}
