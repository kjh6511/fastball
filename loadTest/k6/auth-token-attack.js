import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 1,
  iterations: 1,
};

const BASE_URL = __ENV.BASE_URL || "http://localhost:8080";
const API_PREFIX = __ENV.API_PREFIX || "/api";
const GAME_ID = Number(__ENV.GAME_ID || 1);

const USER_LOGIN_ID = __ENV.USER_LOGIN_ID || "user01";
const USER_PASSWORD = __ENV.USER_PASSWORD || "1234";

const LOGIN_URL = `${BASE_URL}${API_PREFIX}/auth/login`;
const STATUS_URL = `${BASE_URL}${API_PREFIX}/queue/games/${GAME_ID}/status`;

function login(loginId, password) {
  return http.post(
    LOGIN_URL,
    JSON.stringify({ loginId, password }),
    { headers: { "Content-Type": "application/json" } }
  );
}

function accessStatus(token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return http.get(STATUS_URL, { headers });
}

function parseAccessToken(res) {
  try {
    return JSON.parse(res.body)?.data?.accessToken || "";
  } catch (e) {
    return "";
  }
}

function tamperToken(token) {
  if (!token || token.length < 10) return `${token}x`;
  const tail = token[token.length - 1];
  const replaced = tail === "a" ? "b" : "a";
  return token.slice(0, -1) + replaced;
}

export default function () {
  const okLogin = login(USER_LOGIN_ID, USER_PASSWORD);
  check(okLogin, {
    "정상 로그인 응답 200": (r) => r.status === 200,
  });

  const token = parseAccessToken(okLogin);
  check(token, {
    "정상 로그인 시 accessToken 발급": (t) => !!t,
  });

  const okRes = accessStatus(token);
  check(okRes, {
    "정상 토큰으로 보호 API 접근 성공": (r) => r.status === 200,
  });

  const noTokenRes = accessStatus("");
  check(noTokenRes, {
    "토큰 없음 요청 차단": (r) => r.status === 401 || r.status === 403,
  });

  const fakeTokenRes = accessStatus("this.is.fake.token");
  check(fakeTokenRes, {
    "위조 토큰 요청 차단": (r) => r.status === 401 || r.status === 403,
  });

  const tamperedRes = accessStatus(tamperToken(token));
  check(tamperedRes, {
    "변조 토큰 요청 차단": (r) => r.status === 401 || r.status === 403,
  });

  const badLogin = login(USER_LOGIN_ID, "wrong-password");
  check(badLogin, {
    "비밀번호 오류 로그인 차단": (r) => r.status === 401 || r.status === 400,
  });

  sleep(1);
}
