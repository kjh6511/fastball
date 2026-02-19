package com.fastball.domain.game.service;

import com.fastball.domain.booking.service.GameSeatGenerator;
import com.fastball.domain.game.dto.response.GameScheduleUploadResult;
import com.fastball.domain.game.entity.Game;
import com.fastball.domain.game.entity.enums.GameStatus;
import com.fastball.domain.game.repository.GameRepository;
import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.domain.team.entity.Team;
import com.fastball.domain.team.repository.TeamRepository;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFTable;
import org.apache.poi.xwpf.usermodel.XWPFTableRow;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class GameScheduleParser {

    private final GameRepository gameRepository;
    private final TeamRepository teamRepository;
    private final GameSeatGenerator gameSeatGenerator;

    @Value("${parser.mode}")
    private String parserMode;

    @Value("${parser.row-limit}")
    private int rowLimit;

    @Transactional
    public GameScheduleUploadResult parseDocxSchedule(XWPFDocument document) {
        int registeredCount = 0;
        int skippedDuplicateCount = 0;
        int failedCount = 0;

        // 1. 팀 정보를 맵으로 관리 (ShortName 기준)
        Map<String, Team> teamMap = teamRepository.findAll().stream()
                .collect(Collectors.toMap(Team::getShortName, team -> team));

        String currentMonth = "3"; // 기본 시작 월
        if (document.getTables().isEmpty()) {
            log.error("문서에 표가 존재하지 않습니다.");
            throw new BusinessException(ErrorCode.INVALID_INPUT_VALUE, "문서에 표가 존재하지 않습니다.");
        }
        XWPFTable table = document.getTables().get(0);
        List<XWPFTableRow> rows = table.getRows();

        int totalRows = rows.size();
        int limit = "test".equals(parserMode) ? Math.min(totalRows, rowLimit) : totalRows;

        log.info("파싱 시작 - 모드: {}, 제한 행: {}/{}", parserMode, limit, totalRows);

        for (int i = 0; i < limit; i++) {
            XWPFTableRow row = rows.get(i);

            List<String> rowData = row.getTableCells().stream()
                    .map(cell -> cell.getText().trim())
                    .collect(Collectors.toList());

            if (rowData.size() < 4) continue;

            String monthPart = rowData.get(0).replaceAll("[^0-9]", "");
            if (!monthPart.isEmpty()) {
                currentMonth = monthPart;
            }

            String dayPart = rowData.get(1).replaceAll("[^0-9]", "");
            if (dayPart.isEmpty()) continue;

            for (int j = 3; j < rowData.size(); j++) {
                String match = rowData.get(j);
                if (match == null || !match.contains("-")) {
                    continue;
                }

                try {
                    MatchProcessResult result = processMatch(teamMap, currentMonth, dayPart, match);
                    if (result == MatchProcessResult.REGISTERED) {
                        registeredCount++;
                    } else if (result == MatchProcessResult.SKIPPED_DUPLICATE) {
                        skippedDuplicateCount++;
                    }
                } catch (Exception e) {
                    failedCount++;
                    log.error("경기 등록 실패 - month={}, day={}, rawMatch={}", currentMonth, dayPart, match, e);
                }
            }
        }

        log.info("일정 업로드 완료 - 등록={}, 중복스킵={}, 실패={}", registeredCount, skippedDuplicateCount, failedCount);
        return new GameScheduleUploadResult(registeredCount, skippedDuplicateCount, failedCount);
    }

    private MatchProcessResult processMatch(Map<String, Team> teamMap, String month, String day, String match) {
        // 괄호 및 지역명 제거 (예: "KT-LG(잠실)" -> "KT-LG")
        String cleanMatch = match.replaceAll("\\(.*?\\)", "").trim();
        String[] teams = cleanMatch.split("-");

        if (teams.length < 2) return MatchProcessResult.FAILED;

        Team awayTeam = teamMap.get(teams[0].trim());
        Team homeTeam = teamMap.get(teams[1].trim());

        if (homeTeam == null || awayTeam == null) {
            log.warn("팀 정보를 찾을 수 없음: {} vs {}", teams[0], teams[1]);
            return MatchProcessResult.FAILED;
        }

        Stadium stadium = homeTeam.getHomeStadium();
        // [기준] 경기 시작 시간은 무조건 18:30 고정
        LocalDateTime gameTime = LocalDateTime.of(2026, Integer.parseInt(month), Integer.parseInt(day), 18, 30);

        // [중복 체크]
        if (gameRepository.existsByStadiumAndGameDateTime(stadium, gameTime)) {
            log.info("이미 등록된 경기 스킵: {} vs {} @ {}", awayTeam.getShortName(), homeTeam.getShortName(), gameTime);
            return MatchProcessResult.SKIPPED_DUPLICATE;
        }

        try {
            // 1. Game 저장
            Game game = gameRepository.save(Game.builder()
                    .stadium(stadium)
                    .homeTeam(homeTeam)
                    .awayTeam(awayTeam)
                    .gameDateTime(gameTime)
                    .bookingOpenAt(BookingOpenTimePolicy.defaultOpenAt(gameTime))
                    .status(GameStatus.BEFORE)
                    .build());

            // 2. GameSeat 대량 생성
            gameSeatGenerator.generateForGame(game);
            return MatchProcessResult.REGISTERED;
        } catch (DataIntegrityViolationException e) {
            log.info("유니크 제약으로 중복 스킵: {} vs {} @ {}", awayTeam.getShortName(), homeTeam.getShortName(), gameTime);
            return MatchProcessResult.SKIPPED_DUPLICATE;
        }
    }

    private enum MatchProcessResult {
        REGISTERED,
        SKIPPED_DUPLICATE,
        FAILED
    }
}
