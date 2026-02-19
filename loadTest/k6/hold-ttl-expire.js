import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  iterations: 1,
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const API_PREFIX = __ENV.API_PREFIX || "/api";
const GAME_ID = Number(__ENV.GAME_ID || 1);
const HOLD_WAIT_SEC = Number(__ENV.HOLD_WAIT_SEC || 130);

const ADMIN_LOGIN_ID = __ENV.ADMIN_LOGIN_ID || "admin";
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || "admin";
const USER_LOGIN_ID = __ENV.USER_LOGIN_ID || "user04";
const USER_PASSWORD = __ENV.USER_PASSWORD || "1234";

const LOGIN_URL = `${BASE_URL}${API_PREFIX}/auth/login`;
const POLICY_URL = `${BASE_URL}${API_PREFIX}/admin/queues/policy`;
const STATUS_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/status`;
const ZONE_SUMMARY_URL = `${BASE_URL}${API_PREFIX}/bookings/games/${GAME_ID}/zones/summary`;
const ZONE_SEATS_URL = `${BASE_URL}${API_PREFIX}/bookings/games/${GAME_ID}/zones/seats`;
const HOLD_URL = `${BASE_URL}${API_PREFIX}/bookings/games/${GAME_ID}/hold`;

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
  const body = { mode: "FORCE_OFF", threshold: 1, batchSize: 1 };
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

function pickAvailableSeat(token) {
  const zoneRes = http.get(ZONE_SUMMARY_URL, { headers: authHeaders(token) });
  check(zoneRes, {
    "구역 요약 조회 200": (r) => r.status === 200,
  });
  const zones = parseData(zoneRes);
  if (!Array.isArray(zones)) return null;

  const zone = zones.find((z) => Number(z.availableSeats || 0) > 0)?.section;
  if (!zone) return null;

  const seatsRes = http.get(`${ZONE_SEATS_URL}?zone=${encodeURIComponent(zone)}`, {
    headers: authHeaders(token),
  });
  check(seatsRes, {
    "구역 좌석 조회 200": (r) => r.status === 200,
  });
  const seats = parseData(seatsRes);
  if (!Array.isArray(seats)) return null;

  const seat = seats.find((s) => s.status === "AVAILABLE");
  if (!seat) return null;
  return { zone, seatId: seat.seatId };
}

function getSeatStatus(token, zone, seatId) {
  const res = http.get(`${ZONE_SEATS_URL}?zone=${encodeURIComponent(zone)}`, {
    headers: authHeaders(token),
  });
  if (res.status !== 200) return "";
  const seats = parseData(res);
  if (!Array.isArray(seats)) return "";
  const seat = seats.find((s) => Number(s.seatId) === Number(seatId));
  return seat?.status || "";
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

  const picked = pickAvailableSeat(userToken);
  check(picked, {
    "테스트용 빈 좌석 확보": (v) => v !== null,
  });
  if (!picked) return;

  const holdRes = http.post(
    HOLD_URL,
    JSON.stringify({ seatIds: [picked.seatId] }),
    {
      headers: {
        ...authHeaders(userToken),
        "Content-Type": "application/json",
      },
    }
  );
  check(holdRes, {
    "좌석 선점 응답 201": (r) => r.status === 201,
  });
  if (holdRes.status !== 201) return;

  const pendingStatus = getSeatStatus(userToken, picked.zone, picked.seatId);
  check(pendingStatus, {
    "선점 직후 좌석 상태 PENDING": (s) => s === "PENDING",
  });

  sleep(HOLD_WAIT_SEC);

  const releasedStatus = getSeatStatus(userToken, picked.zone, picked.seatId);
  check(releasedStatus, {
    "TTL 만료 후 좌석 상태 AVAILABLE": (s) => s === "AVAILABLE",
  });
}
