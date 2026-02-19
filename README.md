# Fastball Backend

Redis 대기열 기반 야구 예매 백엔드 프로젝트입니다.  
동시 접속 환경에서 순번 제어, 좌석 선점 정합성, 운영 정책 튜닝에 집중했습니다.

## 프로젝트 핵심
- Redis 대기열 제어: `FORCE_ON`, `FORCE_OFF`, `AUTO`
- 좌석 상태 전이: `AVAILABLE -> PENDING -> SOLD`
- 원자 업데이트 기반 동시성 제어: `holdAtomically`, `markSoldAtomically`
- 선점 TTL 만료 자동 해제: `booking:expire:{bookingId}`
- 자동 좌석 배정: 연속 좌석 우선 + 경합 시 재시도
- 관리자 운영 API: 대기열 정책/모니터링/요약

## 아키텍처
- 도메인 기반 계층형 모놀리식
- `Controller -> Service -> Repository` 책임 분리
- 인증: Spring Security + JWT (Refresh Token Redis 관리)
- 영속 데이터: MySQL
- 실시간 상태 데이터: Redis
- 스케줄러: 대기열 입장 처리, 선점 만료 처리, 경기 상태 처리

## 기술 스택
- Java 17
- Spring Boot, Spring Security, Spring Data JPA
- Querydsl
- MySQL, Redis
- Docker Compose
- k6

## 주요 API 예시
- 로그인: `POST /api/auth/login`
- 대기열 입장: `POST /api/queue/games/{gameId}/enter`
- 대기열 상태: `GET /api/queue/games/{gameId}/status`
- 좌석 선점: `POST /api/bookings/games/{gameId}/hold`
- 자동배정 선점: `POST /api/bookings/games/{gameId}/auto-hold`
- 결제 완료: `POST /api/bookings/{bookingId}/pay`
- 관리자 정책 변경: `PATCH /api/admin/queues/policy`

## k6 검증 스크립트
`loadTest/k6` 하위 시나리오:
- `queue-load.js`: 대기열 기본 부하 흐름
- `queue-order-check.js`: 순번 보장 검증
- `seat-hold-race.js`: 동일 좌석 동시 선점 경합
- `auto-assign.js`: 자동배정 성공 흐름
- `hold-ttl-expire.js`: 선점 TTL 만료 복구
- `auth-token-attack.js`: 인증/토큰 차단 시나리오
- `actuator-smoke.js`: Actuator 연결 확인

예시 실행:
```bash
GAME_ID=1 VUS=30 DURATION=30s POLL_INTERVAL_SEC=3 POLL_MAX_SEC=30 \
k6 run loadTest/k6/queue-load.js
```

## 트러블슈팅 요약
- 대기열 정책 고정값 한계 -> 관리자 정책 제어(mode/threshold/batchSize) 도입
- 직링크 우회 접근 가능성 -> 예매 API active 공통 검증으로 차단
- 동시 좌석 요청 충돌 -> 조건부 원자 업데이트 + 재시도 적용
