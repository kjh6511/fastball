package com.fastball.global.common.dto.request;

import lombok.Getter;
import lombok.Setter;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

@Getter
@Setter
public abstract class PageableSearchRequest {
    private int page = 0;   // 페이지 번호 (0부터 시작)
    private int size = 10;  // 한 페이지당 데이터 개수

    public Pageable getPageable() {
        return PageRequest.of(page, size);
    }
}
