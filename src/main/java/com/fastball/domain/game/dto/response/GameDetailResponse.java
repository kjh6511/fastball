package com.fastball.domain.game.dto.response;

import com.fastball.domain.booking.dto.response.ZoneSummaryResponse;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
@Schema(description = "경기 상세 정보 및 구역별 요약 응답")
public class GameDetailResponse {

    @Schema(description = "경기 기본 정보")
    private GameListResponse gameInfo;

    @Schema(description = "구역별 잔여석 요약 리스트")
    private List<ZoneSummaryResponse> sections;
}
