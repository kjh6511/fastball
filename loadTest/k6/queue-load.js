import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: Number(__ENV.VUS || 5),
  duration: __ENV.DURATION || "30s",
  gracefulStop: "5s",
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const API_PREFIX = __ENV.API_PREFIX || "/api";
const GAME_ID = Number(__ENV.GAME_ID || 1);

const USER_LOGIN_PREFIX = __ENV.USER_LOGIN_PREFIX || "user";
const USER_PASSWORD = __ENV.USER_PASSWORD || "1234";
const USER_COUNT = Number(__ENV.USER_COUNT || 15);
const USER_START_INDEX = Number(__ENV.USER_START_INDEX || 1);

const POLL_INTERVAL_SEC = Number(__ENV.POLL_INTERVAL_SEC || 3);
const POLL_MAX_SEC = Number(__ENV.POLL_MAX_SEC || 30);
const ACTIVE_STAY_SEC = Number(__ENV.ACTIVE_STAY_SEC || 3);

const LOGIN_URL = `${BASE_URL}${API_PREFIX}/auth/login`;
const ENTER_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/enter`;
const STATUS_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/status`;
const LEAVE_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/leave`;

function pad2(n) {
  return String(n).padStart(2, "0");
}

function vuLoginId() {
  const seq = USER_START_INDEX + ((__VU - 1) % USER_COUNT);
  return `${USER_LOGIN_PREFIX}${pad2(seq)}`;
}

function loginAndGetToken(loginId, password) {
  const res = http.post(
    LOGIN_URL,
    JSON.stringify({ loginId, password }),
    {
      headers: { "Content-Type": "application/json" },
      tags: { name: "auth_login" },
    }
  );

  check(res, {
    "로그인 응답 200": (r) => r.status === 200,
  });

  if (res.status !== 200) return "";

  try {
    const body = JSON.parse(res.body);
    return body?.data?.accessToken || "";
  } catch (e) {
    return "";
  }
}

function authHeaders(token) {
  return {
    Authorization: `Bearer ${token}`,
  };
}

function parseQueueData(res) {
  try {
    return JSON.parse(res.body)?.data || null;
  } catch (e) {
    return null;
  }
}

export default function () {
  const loginId = vuLoginId();
  const token = loginAndGetToken(loginId, USER_PASSWORD);
  if (!token) return;

  const enterRes = http.post(ENTER_URL, null, {
    headers: authHeaders(token),
    tags: { name: "queue_enter" },
  });

  check(enterRes, {
    "대기열 입장 응답 200": (r) => r.status === 200,
  });

  if (enterRes.status !== 200) return;

  let allowed = false;
  const loops = Math.max(1, Math.floor(POLL_MAX_SEC / POLL_INTERVAL_SEC));

  for (let i = 0; i < loops; i++) {
    const statusRes = http.get(STATUS_URL, {
      headers: authHeaders(token),
      tags: { name: "queue_status" },
    });

    check(statusRes, {
      "대기열 상태조회 응답 200": (r) => r.status === 200,
    });

    const data = parseQueueData(statusRes);
    check(data, {
      "상태 응답에 allowed 포함": (d) => d !== null && typeof d.allowed === "boolean",
      "상태 응답에 waitingCount 포함": (d) =>
        d !== null && typeof d.waitingCount === "number",
    });

    if (data?.allowed === true) {
      allowed = true;
      break;
    }

    sleep(POLL_INTERVAL_SEC);
  }

  if (allowed && ACTIVE_STAY_SEC > 0) {
    sleep(ACTIVE_STAY_SEC);
  }

  const leaveRes = http.post(LEAVE_URL, null, {
    headers: authHeaders(token),
    tags: { name: "queue_leave" },
  });

  check(leaveRes, {
    "대기열 이탈 응답 200": (r) => r.status === 200,
  });
}
