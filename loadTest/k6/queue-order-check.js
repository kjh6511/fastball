import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  iterations: 1,
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const API_PREFIX = __ENV.API_PREFIX || "/api";
const GAME_ID = Number(__ENV.GAME_ID || 1);

const ADMIN_LOGIN_ID = __ENV.ADMIN_LOGIN_ID || "admin";
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || "admin";

const USER_LOGIN_PREFIX = __ENV.USER_LOGIN_PREFIX || "user";
const USER_PASSWORD = __ENV.USER_PASSWORD || "1234";
const USER_COUNT = Number(__ENV.USER_COUNT || 5);
const USER_START_INDEX = Number(__ENV.USER_START_INDEX || 1);

const POLL_ROUNDS = Number(__ENV.POLL_ROUNDS || 6);
const POLL_INTERVAL_SEC = Number(__ENV.POLL_INTERVAL_SEC || 1);
const FORCE_ON_BATCH_SIZE = Number(__ENV.BATCH_SIZE || 1);

const LOGIN_URL = `${BASE_URL}${API_PREFIX}/auth/login`;
const ENTER_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/enter`;
const STATUS_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/status`;
const POLICY_URL = `${BASE_URL}${API_PREFIX}/admin/queues/policy`;

function pad2(n) {
  return String(n).padStart(2, "0");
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

function authHeaders(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function parseData(res) {
  try {
    return JSON.parse(res.body)?.data || null;
  } catch (e) {
    return null;
  }
}

function updatePolicy(adminToken) {
  const body = {
    mode: "FORCE_ON",
    threshold: 1,
    batchSize: FORCE_ON_BATCH_SIZE,
  };

  const res = http.patch(POLICY_URL, JSON.stringify(body), {
    headers: {
      ...authHeaders(adminToken),
      "Content-Type": "application/json",
    },
  });

  check(res, {
    "관리자 대기열 정책 변경 성공": (r) => r.status === 200,
  });
}

function isNonDecreasing(arr) {
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) return false;
  }
  return true;
}

export default function () {
  const adminToken = login(ADMIN_LOGIN_ID, ADMIN_PASSWORD);
  check(adminToken, {
    "관리자 로그인 성공": (t) => !!t,
  });
  if (adminToken) {
    updatePolicy(adminToken);
  }

  const users = [];
  for (let i = 0; i < USER_COUNT; i++) {
    const seq = USER_START_INDEX + i;
    const loginId = `${USER_LOGIN_PREFIX}${pad2(seq)}`;
    const token = login(loginId, USER_PASSWORD);
    check(token, {
      [`${loginId} 로그인 성공`]: (t) => !!t,
    });
    if (!token) continue;

    const enterRes = http.post(ENTER_URL, null, { headers: authHeaders(token) });
    check(enterRes, {
      [`${loginId} 대기열 입장 200`]: (r) => r.status === 200,
    });

    users.push({ loginId, token });
    sleep(0.1);
  }

  const snapshot = [];
  for (const user of users) {
    const res = http.get(STATUS_URL, { headers: authHeaders(user.token) });
    check(res, {
      [`${user.loginId} 상태조회 200`]: (r) => r.status === 200,
    });
    const data = parseData(res);
    check(data, {
      [`${user.loginId} 상태 필드 포함`]: (d) =>
        d !== null &&
        typeof d.allowed === "boolean" &&
        typeof d.position === "number",
    });
    snapshot.push({
      loginId: user.loginId,
      allowed: !!data?.allowed,
      position: Number(data?.position || 0),
    });
  }

  const waitingPositions = snapshot
    .filter((s) => !s.allowed && s.position > 0)
    .map((s) => s.position);

  if (waitingPositions.length > 1) {
    check(waitingPositions, {
      "입장 순서 기준 대기 순번 오름차순 유지": (arr) =>
        isNonDecreasing(arr),
    });
  }

  let observedAllowed = snapshot.some((s) => s.allowed);
  for (let i = 0; i < POLL_ROUNDS && !observedAllowed; i++) {
    for (const user of users) {
      const res = http.get(STATUS_URL, { headers: authHeaders(user.token) });
      const data = parseData(res);
      if (data?.allowed === true) {
        observedAllowed = true;
        break;
      }
    }
    sleep(POLL_INTERVAL_SEC);
  }

  check(observedAllowed, {
    "최소 1명 이상 최종 입장 허용": (v) => v === true,
  });
}
