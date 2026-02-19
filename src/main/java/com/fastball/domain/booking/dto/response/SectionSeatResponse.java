package com.fastball.domain.booking.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
@Schema(description = "구역별 상세 좌석 정보 응답")
public class SectionSeatResponse {

    @Schema(description = "좌석 ID", example = "101")
    private Long seatId;

    @Schema(description = "행 번호", example = "1")
    private int rowNum;

    @Schema(description = "열 번호", example = "15")
    private int colNum;

    @Schema(description = "좌석 번호", example = "A-15")
    private String seatNumber;

    @Schema(description = "좌석 가격", example = "15000")
    private int price;

    @Schema(description = "좌석 상태", example = "AVAILABLE", allowableValues = {"AVAILABLE", "PENDING", "RESERVED"})
    private String status;

    public SectionSeatResponse(Long seatId, String seatRow, Integer seatNumber, Integer price, String status) {
        this.seatId = seatId;
        this.rowNum = parseRowNum(seatRow);
        this.colNum = seatNumber == null ? 0 : seatNumber;
        this.seatNumber = (seatRow == null || seatRow.isBlank())
                ? String.valueOf(this.colNum)
                : seatRow + "-" + this.colNum;
        this.price = price == null ? 0 : price;
        this.status = status;
    }

    private int parseRowNum(String seatRow) {
        if (seatRow == null) return 0;
        String normalized = seatRow.trim().toUpperCase();
        if (normalized.isBlank()) return 0;

        String digits = normalized.replaceAll("\\D", "");
        if (!digits.isBlank()) {
            return Integer.parseInt(digits);
        }

        // A=1, B=2 ... Z=26, AA=27 방식으로 행 순번 계산
        int value = 0;
        for (int i = 0; i < normalized.length(); i++) {
            char ch = normalized.charAt(i);
            if (ch < 'A' || ch > 'Z') continue;
            value = (value * 26) + (ch - 'A' + 1);
        }
        return value;
    }
}
