package com.fastball.global.common.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import org.springframework.data.domain.Page;

import java.util.List;

@Getter
@Schema(description = "공통 페이징 응답 래퍼")
public class CommonPageResponse<T> {

    @Schema(description = "데이터 목록")
    private List<T> content;

    @Schema(description = "현재 페이지 번호 (0부터 시작)", example = "0")
    private int pageNumber;

    @Schema(description = "한 페이지당 데이터 개수", example = "10")
    private int pageSize;

    @Schema(description = "전체 데이터 개수", example = "125")
    private long totalElements;

    @Schema(description = "전체 페이지 수", example = "13")
    private int totalPages;

    @Schema(description = "마지막 페이지 여부", example = "false")
    private boolean last;

    public CommonPageResponse(Page<T> page) {
        this.content = page.getContent();
        this.pageNumber = page.getNumber();
        this.pageSize = page.getSize();
        this.totalElements = page.getTotalElements();
        this.totalPages = page.getTotalPages();
        this.last = page.isLast();
    }
}
