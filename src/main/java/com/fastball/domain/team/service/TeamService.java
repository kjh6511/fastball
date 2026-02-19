package com.fastball.domain.team.service;

import com.fastball.domain.admin.team.dto.AdminTeamSearchRequest;
import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.domain.stadium.repository.StadiumRepository;
import com.fastball.domain.team.dto.request.TeamRequest;
import com.fastball.domain.team.dto.response.TeamListResponse;
import com.fastball.domain.team.entity.Team;
import com.fastball.domain.team.repository.TeamRepository;
import com.fastball.global.common.dto.response.CommonPageResponse;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
@Transactional
public class TeamService {

    private final TeamRepository teamRepository;
    private final StadiumRepository stadiumRepository;

    @Value("${file.upload.team-logo-dir:./uploads/teamLogo}")
    private String teamLogoDir;

    public Long registerTeam(TeamRequest dto, MultipartFile logoFile) {
        Stadium stadium = stadiumRepository.findById(dto.getStadiumId())
                .orElseThrow(() -> new BusinessException(ErrorCode.STADIUM_NOT_FOUND));

        // name 또는 shortName 중복 방지
        if (teamRepository.existsByNameOrShortName(dto.getName(), dto.getShortName())) {
            throw new BusinessException(ErrorCode.DUPLICATE_TEAM, "팀명 또는 약칭이 이미 존재합니다.");
        }

        String logoPath = null;
        if (logoFile != null && !logoFile.isEmpty()) {
            logoPath = saveTeamLogo(dto.getShortName(), logoFile);
        }

        Team team = Team.builder()
                .name(dto.getName())
                .shortName(dto.getShortName())
                .homeStadium(stadium)
                .logoUrl(logoPath)
                .hasMembership(false)
                .build();

        return teamRepository.save(team).getId();
    }

    public Long updateTeam(Long teamId, TeamRequest dto, MultipartFile logoFile) {
        Team team = teamRepository.findById(teamId)
                .orElseThrow(() -> new BusinessException(ErrorCode.TEAM_NOT_FOUND));

        Stadium stadium = stadiumRepository.findById(dto.getStadiumId())
                .orElseThrow(() -> new BusinessException(ErrorCode.STADIUM_NOT_FOUND));

        if (teamRepository.existsByNameAndIdNot(dto.getName(), teamId)
                || teamRepository.existsByShortNameAndIdNot(dto.getShortName(), teamId)) {
            throw new BusinessException(ErrorCode.DUPLICATE_TEAM, "중복된 구단명이나 약칭이 있습니다");
        }

        team.updateInfo(dto.getName(), dto.getShortName(), stadium);

        if (logoFile != null && !logoFile.isEmpty()) {
            String logoPath = saveTeamLogo(dto.getShortName(), logoFile);
            team.updateLogoUrl(logoPath);
        }

        return team.getId();
    }

    @Transactional(readOnly = true)
    public void validateNameOrShortNameAvailable(String name, String shortName) {
        String trimmedName = name == null ? null : name.trim();
        String trimmedShortName = shortName == null ? null : shortName.trim();

        if ((trimmedName == null || trimmedName.isBlank())
                && (trimmedShortName == null || trimmedShortName.isBlank())) {
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "구단명 또는 약칭 중 하나는 입력해야 합니다.");
        }

        boolean duplicated = false;
        if (trimmedName != null && !trimmedName.isBlank()) {
            duplicated = teamRepository.existsByName(trimmedName);
        }
        if (!duplicated && trimmedShortName != null && !trimmedShortName.isBlank()) {
            duplicated = teamRepository.existsByShortName(trimmedShortName);
        }

        if (duplicated) {
            throw new BusinessException(ErrorCode.DUPLICATE_TEAM, "중복된 구단명이나 약칭이 있습니다");
        }
    }

    private String saveTeamLogo(String shortName, MultipartFile file) {
        try {
            Path uploadDir = Paths.get(teamLogoDir).toAbsolutePath().normalize();
            Files.createDirectories(uploadDir);

            String ext = getExtension(file.getOriginalFilename());
            String safeShortName = shortName == null ? "team" : shortName.trim().replaceAll("[^a-zA-Z0-9가-힣_-]", "_");
            String filename = safeShortName + "." + ext; // 약칭 기준으로 덮어쓰기
            Path target = uploadDir.resolve(filename);

            try (var in = file.getInputStream()) {
                Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
            }

            // 정적 서빙 경로로 반환 (아래 WebMvcConfig에서 매핑)
            return "/uploads/teamLogo/" + filename;

        } catch (Exception e) {
            log.error("팀 로고 업로드 실패: shortName={}, originalFilename={}, dir={}",
                    shortName, file.getOriginalFilename(), teamLogoDir, e);
            throw new BusinessException(ErrorCode.FILE_UPLOAD_FAILED, "로고 업로드 실패");
        }
    }

    private String getExtension(String originalFilename) {
        if (originalFilename == null || !originalFilename.contains(".")) return "png";
        return originalFilename.substring(originalFilename.lastIndexOf('.') + 1).toLowerCase();
    }


    @Transactional(readOnly = true)
    public List<TeamListResponse> getTeams() {
        return teamRepository.findAll()
                .stream()
                .map(TeamListResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CommonPageResponse<TeamListResponse> search(AdminTeamSearchRequest condition) {
        Page<Team> page = teamRepository.search(condition);
        Page<TeamListResponse> responsePage = page.map(TeamListResponse::from);
        return new CommonPageResponse<>(responsePage);
    }

}
