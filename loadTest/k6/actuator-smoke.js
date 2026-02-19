import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  iterations: 1,
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const API_PREFIX = __ENV.API_PREFIX || "/api";
const ADMIN_TOKEN = __ENV.ADMIN_TOKEN || "";
const ADMIN_LOGIN_ID = __ENV.ADMIN_LOGIN_ID || "";
const ADMIN_PASSWORD = __ENV.ADMIN_PASSWORD || "";

const HEALTH_URL = `${BASE_URL}${API_PREFIX}/actuator/health`;
const METRIC_URL = `${BASE_URL}${API_PREFIX}/actuator/metrics/jvm.memory.used`;
const LOGIN_URL = `${BASE_URL}${API_PREFIX}/auth/login`;

function resolveAccessToken() {
  if (ADMIN_TOKEN) {
    return ADMIN_TOKEN;
  }

  if (!ADMIN_LOGIN_ID || !ADMIN_PASSWORD) {
    return "";
  }

  const loginRes = http.post(
    LOGIN_URL,
    JSON.stringify({
      loginId: ADMIN_LOGIN_ID,
      password: ADMIN_PASSWORD,
    }),
    {
      headers: { "Content-Type": "application/json" },
      tags: { name: "auth_login" },
    }
  );

  check(loginRes, {
    "로그인 응답 200": (r) => r.status === 200,
    "로그인 응답에 accessToken 포함": (r) => {
      try {
        const body = JSON.parse(r.body);
        return !!body?.data?.accessToken;
      } catch (e) {
        return false;
      }
    },
  });

  if (loginRes.status !== 200) {
    return "";
  }

  try {
    const body = JSON.parse(loginRes.body);
    return body?.data?.accessToken || "";
  } catch (e) {
    return "";
  }
}

export default function () {
  const healthRes = http.get(HEALTH_URL, {
    tags: { name: "actuator_health" },
  });

  check(healthRes, {
    "헬스체크 응답 200": (r) => r.status === 200,
    "헬스체크 상태가 UP": (r) => r.body && r.body.includes('"status":"UP"'),
  });

  const accessToken = resolveAccessToken();

  const headers = accessToken
    ? { Authorization: `Bearer ${accessToken}` }
    : {};

  const metricRes = http.get(METRIC_URL, {
    headers,
    tags: { name: "actuator_metric_jvm_memory_used" },
  });

  check(metricRes, {
    "메트릭 응답 검증(관리자 인증 시 200)": (r) =>
      accessToken ? r.status === 200 : r.status === 401 || r.status === 403,
  });

  sleep(1);
}
