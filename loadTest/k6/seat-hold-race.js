import http from "k6/http";
import { check } from "k6";
import { Counter } from "k6/metrics";

const holdSuccesses = new Counter("hold_successes");
const holdConflicts = new Counter("hold_conflicts");

export const options = {
  scenarios: {
    seat_race: {
      executor: "per-vu-iterations",
      vus: 2,
      iterations: 1,
      maxDuration: "30s",
    },
  },
  thresholds: {
    hold_successes: ["count==1"],
    hold_conflicts: ["count==1"],
  },
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const API_PREFIX = __ENV.API_PREFIX || "/api";
const GAME_ID = Number(__ENV.GAME_ID || 1);

const ADMIN_LOGIN_ID = __ENV.ADMIN_LOGIN_ID || "admin";
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || "admin";
const USER_A_LOGIN = __ENV.USER_A_LOGIN || "user01";
const USER_B_LOGIN = __ENV.USER_B_LOGIN || "user02";
const USER_PASSWORD = __ENV.USER_PASSWORD || "1234";

const LOGIN_URL = `${BASE_URL}${API_PREFIX}/auth/login`;
const POLICY_URL = `${BASE_URL}${API_PREFIX}/admin/queues/policy`;
const STATUS_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/status`;
const ZONE_SUMMARY_URL = `${BASE_URL}${API_PREFIX}/bookings/games/${GAME_ID}/zones/summary`;
const ZONE_SEATS_URL = `${BASE_URL}${API_PREFIX}/bookings/games/${GAME_ID}/zones/seats`;
const HOLD_URL = `${BASE_URL}${API_PREFIX}/bookings/games/${GAME_ID}/hold`;
const CANCEL_BASE_URL = `${BASE_URL}${API_PREFIX}/bookings`;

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

function ensureActive(token) {
  const res = http.get(STATUS_URL, { headers: authHeaders(token) });
  check(res, {
    "활성 마커용 상태조회 200": (r) => r.status === 200,
  });
}

function pickAvailableSeat(token) {
  const zoneRes = http.get(ZONE_SUMMARY_URL, { headers: authHeaders(token) });
  check(zoneRes, {
    "구역 요약 조회 200": (r) => r.status === 200,
  });
  const zones = parseData(zoneRes);
  if (!Array.isArray(zones)) return null;

  const targetZone = zones.find((z) => Number(z.availableSeats || 0) > 0);
  if (!targetZone) return null;

  const seatRes = http.get(
    `${ZONE_SEATS_URL}?zone=${encodeURIComponent(targetZone.section)}`,
    { headers: authHeaders(token) }
  );
  check(seatRes, {
    "구역 좌석 조회 200": (r) => r.status === 200,
  });
  const seats = parseData(seatRes);
  if (!Array.isArray(seats)) return null;

  const seat = seats.find((s) => s.status === "AVAILABLE");
  if (!seat) return null;

  return { zone: targetZone.section, seatId: seat.seatId };
}

export function setup() {
  const adminToken = login(ADMIN_LOGIN_ID, ADMIN_PASSWORD);
  check(adminToken, {
    "관리자 로그인 성공": (t) => !!t,
  });
  if (!adminToken) return null;

  setForceOffPolicy(adminToken);

  const tokenA = login(USER_A_LOGIN, USER_PASSWORD);
  const tokenB = login(USER_B_LOGIN, USER_PASSWORD);
  check(tokenA, { "사용자 A 로그인 성공": (t) => !!t });
  check(tokenB, { "사용자 B 로그인 성공": (t) => !!t });
  if (!tokenA || !tokenB) return null;

  ensureActive(tokenA);
  ensureActive(tokenB);

  const picked = pickAvailableSeat(tokenA);
  check(picked, {
    "테스트용 빈 좌석 1개 확보": (v) => v !== null,
  });
  if (!picked) return null;

  return {
    tokenA,
    tokenB,
    seatId: picked.seatId,
  };
}

export default function (data) {
  check(data, {
    "사전 준비 데이터 존재": (d) => d !== null,
  });
  if (!data) return;

  const token = __VU === 1 ? data.tokenA : data.tokenB;
  const holdRes = http.post(
    HOLD_URL,
    JSON.stringify({ seatIds: [data.seatId] }),
    {
      headers: {
        ...authHeaders(token),
        "Content-Type": "application/json",
      },
    }
  );

  check(holdRes, {
    "좌석 선점 결과가 성공 또는 충돌": (r) => r.status === 201 || r.status === 400,
  });

  if (holdRes.status === 201) {
    holdSuccesses.add(1);
    const bookingId = parseData(holdRes);
    if (bookingId) {
      const cancelRes = http.post(`${CANCEL_BASE_URL}/${bookingId}/cancel`, null, {
        headers: authHeaders(token),
      });
      check(cancelRes, {
        "승자 예약 취소 200": (r) => r.status === 200,
      });
    }
  } else if (holdRes.status === 400) {
    holdConflicts.add(1);
  }
}
