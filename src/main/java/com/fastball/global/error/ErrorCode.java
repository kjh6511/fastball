package com.fastball.global.error;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public enum ErrorCode {
    //공통 범용 에러
    INVALID_INPUT_VALUE(400, "C001", "잘못된 입력 값입니다."),
    ENTITY_NOT_FOUND(404, "C002", "요청하신 정보를 찾을 수 없습니다."),
    INTERNAL_SERVER_ERROR(500, "C003", "서버 내부 오류가 발생했습니다."),
    HANDLE_ACCESS_DENIED(403, "C004", "권한이 없습니다."),

    // 비즈니스 규칙
    BUSINESS_RULE_VIOLATION(400, "B001", "비즈니스 규칙에 위배되는 요청입니다."), // 범용 비즈니스 예외
    ALREADY_OCCUPIED_OR_SOLD(400, "B002", "이미 선택되었거나 판매 완료된 좌석입니다."),
    QUEUE_NOT_ACTIVE(403, "Q001", "아직 입장 대기 중입니다."),
    TEAM_NOT_FOUND(404, "T001", "구단을 찾을 수 없습니다."),
    DUPLICATE_TEAM(409, "T002", "이미 등록된 구단입니다."),
    STADIUM_NOT_FOUND(404, "S001", "야구장을 찾을 수 없습니다."),
    SEAT_POLICY_INVALID_RANGE(400, "S002", "좌석 정책 범위가 올바르지 않습니다."),
    SEAT_POLICY_NOT_FOUND(404, "S003", "좌석 정책을 찾을 수 없습니다."),
    FILE_UPLOAD_FAILED(403, "FQ001", "파일 업로드에 실패했습니다."),

    //인증 관련 에러 (Auth)
    DUPLICATE_LOGIN_ID(400, "M001", "이미 사용 중인 아이디입니다."),
    DUPLICATE_EMAIL(400, "M002", "이미 사용 중인 이메일입니다."),
    LOGIN_FAILED(401, "A001", "아이디 또는 비밀번호가 일치하지 않습니다."),
    UNAUTHORIZED(401, "A002", "로그인이 필요한 서비스입니다."),
    EXPIRED_SESSION(401, "A003", "세션이 만료되었습니다."),
    MEMBER_NOT_ACTIVE(403, "A004", "정지되었거나 탈퇴한 회원입니다."),
    INVALID_TOKEN(401, "A005", "유효하지 않은 토큰입니다."),
    EXPIRED_TOKEN(401, "A006", "토큰이 만료되었습니다."),
    INVALID_REFRESH_TOKEN(401, "A007", "유효하지 않은 리프레시 토큰입니다."),
    EXPIRED_REFRESH_TOKEN(401, "A008", "리프레시 토큰이 만료되었습니다.");

    private final int status;
    private final String code;
    private final String message;
}