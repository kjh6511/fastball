import axios from "axios";
import { tokenStore } from "./tokenStore";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
});

let refreshPromise = null;

// 요청마다 accessToken 자동 첨부
api.interceptors.request.use((config) => {
  const token = tokenStore.getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// 401이면 refresh → 원래 요청 재시도
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;

    const status = error?.response?.status;
    const isUnauthorized = status === 401 || status === 403;

    // refresh API 자체가 실패하면 무한루프 방지
    const isRefreshCall = original?.url?.includes("/auth/refresh");

    if (!isUnauthorized || isRefreshCall) {
      return Promise.reject(error);
    }

    // 이미 재시도한 요청이면 더 이상 반복 X
    if (original._retry) return Promise.reject(error);
    original._retry = true;

    const deviceId = tokenStore.getDeviceId();
    const refreshToken = tokenStore.getRefreshToken();

    // refresh 재료 없으면 바로 로그아웃 처리로 가는 게 맞음
    if (!deviceId || !refreshToken) {
      tokenStore.clearAll();
      return Promise.reject(error);
    }

    try {
      // 동시에 여러 요청이 401 나도 refresh는 1번만 하게
      if (!refreshPromise) {
        refreshPromise = api.post("/auth/refresh", { deviceId, refreshToken });
      }

      const refreshRes = await refreshPromise;
      refreshPromise = null;

      const data = refreshRes?.data?.data ?? refreshRes?.data;

      // 스펙: 새 access/refresh 받으면 refreshToken 저장값 교체 필수
      tokenStore.setAccessToken(data.accessToken);
      tokenStore.setRefreshToken(data.refreshToken);
      tokenStore.setDeviceId(data.deviceId);

      // 원래 요청 Authorization 갱신 후 재시도
      original.headers.Authorization = `Bearer ${data.accessToken}`;
      return api(original);
    } catch (refreshErr) {
      refreshPromise = null;
      tokenStore.clearAll();
      return Promise.reject(refreshErr);
    }
  },
);

export default api;

export const getErrorMessage = (error) => {
  const res = error?.response?.data;
  const message = res?.message ?? error?.message ?? "요청 실패";
  const code = res?.errorCode;
  return code ? `${message} (${code})` : message;
};
