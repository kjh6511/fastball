let accessToken = null;

const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const DEVICE_ID_KEY = "deviceId";

export const tokenStore = {
  // access token (memory)
  getAccessToken() {
    return accessToken;
  },
  setAccessToken(token) {
    accessToken = token;
  },
  clearAccessToken() {
    accessToken = null;
  },

  // refresh token (localStorage)
  getRefreshToken() {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },
  setRefreshToken(token) {
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  },
  clearRefreshToken() {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },

  // deviceId (localStorage)
  getDeviceId() {
    return localStorage.getItem(DEVICE_ID_KEY);
  },
  setDeviceId(deviceId) {
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  },
  clearDeviceId() {
    localStorage.removeItem(DEVICE_ID_KEY);
  },

  clearAll() {
    accessToken = null;
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(DEVICE_ID_KEY);
  },
};
