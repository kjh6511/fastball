package com.fastball.domain.stadium.service;

import com.fastball.domain.admin.stadium.dto.AdminStadiumSearchRequest;
import com.fastball.domain.stadium.dto.request.SeatPolicyCreateRequest;
import com.fastball.domain.stadium.dto.request.StadiumCreateRequest;
import com.fastball.domain.stadium.dto.response.StadiumListResponse;
import com.fastball.domain.stadium.dto.response.StadiumOptionResponse;
import com.fastball.domain.stadium.entity.SeatPolicy;
import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.domain.stadium.repository.SeatPolicyRepository;
import com.fastball.domain.stadium.repository.StadiumRepository;
import com.fastball.global.common.dto.response.CommonPageResponse;
import com.fastball.global.error.BusinessException;
import com.fastball.global.error.ErrorCode;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;


@Service
@RequiredArgsConstructor
public class StadiumService {

    private final StadiumRepository stadiumRepository;
    private final SeatPolicyRepository seatPolicyRepository;

    @Transactional
    public Long registerStadiumWithSeatPolicies(StadiumCreateRequest request) {
        Stadium stadium = Stadium.builder().name(request.getName()).location(request.getLocation()).build();
        Stadium saved = stadiumRepository.save(stadium);

        for (SeatPolicyCreateRequest dto : request.getSeatPolicies()) {
            validateRowRange(dto);
            validateNumberRange(dto);

            SeatPolicy policy = SeatPolicy.builder()
                    .stadium(saved)
                    .zone(dto.getZone())
                    .startRow(dto.getStartRow())
                    .endRow(dto.getEndRow())
                    .startNumber(dto.getStartNumber())
                    .endNumber(dto.getEndNumber())
                    .grade(dto.getGrade())
                    .basePrice(dto.getBasePrice())
                    .build();
            seatPolicyRepository.save(policy);
        }
        return saved.getId();
    }

    private void validateRowRange(SeatPolicyCreateRequest dto) {
        char start = dto.getStartRow().charAt(0);
        char end = dto.getEndRow().charAt(0);
        if (start > end) {
            throw new BusinessException(
                    ErrorCode.SEAT_POLICY_INVALID_RANGE,
                    "좌석 행 범위가 올바르지 않습니다. startRow <= endRow 이어야 합니다."
            );
        }
    }

    private void validateNumberRange(SeatPolicyCreateRequest dto) {
        if (dto.getStartNumber() > dto.getEndNumber()) {
            throw new BusinessException(
                    ErrorCode.SEAT_POLICY_INVALID_RANGE,
                    "좌석 번호 범위가 올바르지 않습니다. startNumber <= endNumber 이어야 합니다."
            );
        }
    }


    @Transactional(readOnly = true)
    public List<StadiumListResponse> getStadiums() {
        return stadiumRepository.findAllWithSeatPolicies()
                .stream()
                .map(StadiumListResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<StadiumOptionResponse> getStadiumOptions() {
        return stadiumRepository.findAll()
                .stream()
                .map(StadiumOptionResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CommonPageResponse<StadiumListResponse> searchStadiums(AdminStadiumSearchRequest condition) {
        Page<Stadium> page = stadiumRepository.searchStadiums(condition);

        List<Long> stadiumIds = page.getContent().stream()
                .map(Stadium::getId)
                .toList();

        Map<Long, List<SeatPolicy>> policiesByStadiumId = stadiumIds.isEmpty()
                ? Map.of()
                : seatPolicyRepository.findByStadiumIdIn(stadiumIds)
                .stream()
                .collect(Collectors.groupingBy(sp -> sp.getStadium().getId()));

        Page<StadiumListResponse> responsePage = page.map(stadium -> StadiumListResponse.from(
                stadium,
                policiesByStadiumId.getOrDefault(stadium.getId(), List.of())
        ));

        return new CommonPageResponse<>(responsePage);
    }

}
