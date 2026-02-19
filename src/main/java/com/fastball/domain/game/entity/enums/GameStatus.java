package com.fastball.domain.game.entity.enums;

import com.fastball.global.common.enums.EnumModel;

public enum GameStatus implements EnumModel {
    BEFORE("경기전"),      // 아직 예매 오픈 전
    PROCEEDING("예매중"),  // 현재 티켓팅이 활발히 일어나는 중 (스케줄러의 타겟!)
    CANCEL("우천취소"),    // 경기가 취소됨 (좌석 전부 AVAILABLE로 풀어줘야 함)
    END("종료");          // 경기 종료 (더 이상 좌석 상태를 변경할 필요 없음)

    private final String value;
    GameStatus(String value){this.value = value;};

    @Override
    public String getKey() {
        return name();
    }
    @Override
    public String getValue(){
        return value;
    }
}
