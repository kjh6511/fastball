package com.fastball.domain.stadium.service;

import com.fastball.domain.stadium.dto.response.StadiumListResponse;
import com.fastball.domain.stadium.entity.SeatPolicy;
import com.fastball.domain.stadium.entity.Stadium;
import com.fastball.domain.stadium.repository.SeatPolicyRepository;
import com.fastball.domain.stadium.repository.StadiumRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class StadiumServiceTest {

    @Autowired StadiumService stadiumService;
    @Autowired StadiumRepository stadiumRepository;
    @Autowired SeatPolicyRepository seatPolicyRepository;

    @Test
    void getStadiums_includesSeatPolicies() {
        List<StadiumListResponse> list = stadiumService.getStadiums();
        list.forEach(r -> System.out.println("stadium=" + r.getName()
                + ", location=" + r.getLocation()
                + ", seatPolicies=" + r.getSeatPolicies().size()));
    }
}
