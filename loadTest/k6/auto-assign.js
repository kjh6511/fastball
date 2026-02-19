import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  iterations: 1,
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const API_PREFIX = __ENV.API_PREFIX || "/api";
const GAME_ID = Number(__ENV.GAME_ID || 1);
const AUTO_COUNT = Number(__ENV.AUTO_COUNT || 2);

const ADMIN_LOGIN_ID = __ENV.ADMIN_LOGIN_ID || "admin";
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || "admin";
const USER_LOGIN_ID = __ENV.USER_LOGIN_ID || "user03";
const USER_PASSWORD = __ENV.USER_PASSWORD || "1234";

const LOGIN_URL = `${BASE_URL}${API_PREFIX}/auth/login`;
const POLICY_URL = `${BASE_URL}${API_PREFIX}/admin/queues/policy`;
const STATUS_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/status`;
const ZONE_SUMMARY_URL = `${BASE_URL}${API_PREFIX}/bookings/games/${GAME_ID}/zones/summary`;
const AUTO_HOLD_URL = `${BASE_URL}${API_PREFIX}/bookings/games/${GAME_ID}/auto-hold`;
const BOOKING_BASE_URL = `${BASE_URL}${API_PREFIX}/bookings`;

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function login(loginId, password) {
  const res = http.post(
    LOGIN_URL,
    JSON.stringify({ loginId, password }),
    { headers: { "Content-Type": "application/json" } }
  );
  if (res.status !== 200) return "";
  try {
    return JSON.parse(res.body)?.data?.accessToken || "";
  } catch (e) {
    return "";
  }
}

function parseData(res) {
  try {
    return JSON.parse(res.body)?.data || null;
  } catch (e) {
    return null;
  }
}

function setForceOffPolicy(adminToken) {
  const body = {
    mode: "FORCE_OFF",
    threshold: 1,
    batchSize: 1,
  };

  const res = http.patch(POLICY_URL, JSON.stringify(body), {
    headers: {
      ...authHeaders(adminToken),
      "Content-Type": "application/json",
    },
  });
  check(res, {
    "정책 FORCE_OFF 설정 200": (r) => r.status === 200,
  });
}

function pickZoneForAutoAssign(token, count) {
  const res = http.get(ZONE_SUMMARY_URL, { headers: authHeaders(token) });
  check(res, {
    "구역 요약 조회 200": (r) => r.status === 200,
  });
  const zones = parseData(res);
  if (!Array.isArray(zones)) return "";

  const found = zones.find((z) => Number(z.availableSeats || 0) >= count);
  return found?.section || "";
}

export default function () {
  const adminToken = login(ADMIN_LOGIN_ID, ADMIN_PASSWORD);
  check(adminToken, {
    "관리자 로그인 성공": (t) => !!t,
  });
  if (adminToken) {
    setForceOffPolicy(adminToken);
  }

  const userToken = login(USER_LOGIN_ID, USER_PASSWORD);
  check(userToken, {
    "사용자 로그인 성공": (t) => !!t,
  });
  if (!userToken) return;

  const statusRes = http.get(STATUS_URL, { headers: authHeaders(userToken) });
  check(statusRes, {
    "활성 마커용 상태조회 200": (r) => r.status === 200,
  });

  const zone = pickZoneForAutoAssign(userToken, AUTO_COUNT);
  check(zone, {
    "요청 좌석 수 이상 남은 구역 존재": (z) => !!z,
  });
  if (!zone) return;

  const autoHoldRes = http.post(
    AUTO_HOLD_URL,
    JSON.stringify({ zone, count: AUTO_COUNT }),
    {
      headers: {
        ...authHeaders(userToken),
        "Content-Type": "application/json",
      },
    }
  );

  check(autoHoldRes, {
    "자동배정 선점 응답 201": (r) => r.status === 201,
  });
  if (autoHoldRes.status !== 201) return;

  const bookingId = parseData(autoHoldRes);
  check(bookingId, {
    "자동배정 선점 후 bookingId 반환": (id) => typeof id === "number",
  });
  if (!bookingId) return;

  const summaryRes = http.get(`${BOOKING_BASE_URL}/${bookingId}/summary`, {
    headers: authHeaders(userToken),
  });
  check(summaryRes, {
    "예약 요약 조회 200": (r) => r.status === 200,
  });

  const summary = parseData(summaryRes);
  check(summary, {
    "요약 좌석 수가 요청 수와 일치": (s) =>
      s !== null && Array.isArray(s.seats) && s.seats.length === AUTO_COUNT,
  });

  const cancelRes = http.post(`${BOOKING_BASE_URL}/${bookingId}/cancel`, null, {
    headers: authHeaders(userToken),
  });
  check(cancelRes, {
    "자동배정 예약 취소 200": (r) => r.status === 200,
  });

  sleep(1);
}
