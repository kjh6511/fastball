import api from "./api";
import { tokenStore } from "./tokenStore";

export const loginApi = async ({ loginId, password }) => {
  const res = await api.post("/auth/login", { loginId, password });

  // 응답 예시: { data: { accessToken, refreshToken, deviceId, expiresInSeconds } }
  const payload = res?.data?.data ?? res?.data;

  tokenStore.setAccessToken(payload.accessToken);
  tokenStore.setRefreshToken(payload.refreshToken);
  tokenStore.setDeviceId(payload.deviceId);

  return payload;
};

export const logoutApi = async () => {
  const deviceId = tokenStore.getDeviceId();
  const refreshToken = tokenStore.getRefreshToken();

  // 서버에서 redis 폐기 요청
  if (deviceId && refreshToken) {
    await api.post("/auth/logout", { deviceId, refreshToken });
  }

  tokenStore.clearAll();
};

// 메뉴바 닉네임 표시용
export const meApi = async () => {
  const res = await api.get("/members/me");
  return res?.data?.data ?? res?.data;
};
