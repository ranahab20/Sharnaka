import axios from "axios";
import { API_URL } from "../lib/config";
import { useAuthStore } from "../Store/auth-store";
import { redirectToLogin } from "../lib/navigation";

export { getErrorMessage, isInsufficientBalanceError } from "../lib/errors";

/*
 * HTTP layer convention
 * ---------------------
 * The backend wraps every success as { success, message, data }.
 * The response interceptor below unwraps it, so `api.get(...)` resolves to
 * `data` itself (the payload), never to the axios response object.
 * Every function in src/api/*.js therefore returns the payload:
 *   - single objects: the object, e.g. getMe() -> { id, name, ... }
 *   - lists: { data: [...], meta } (or pagination/purchases on older routes);
 *     pass them through normalizeList() from ./normalize to get { items, meta }.
 * Errors stay axios errors: use getErrorMessage(err) for an Arabic message,
 * and err.response?.status / err.response?.data?.message when you need detail.
 */

const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  // No global Content-Type: axios sets JSON for plain objects and the
  // multipart boundary for FormData by itself.
});

const AUTH_ROUTES = /\/auth\/(login|register|refresh)\b/;

api.interceptors.request.use((config) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    // Let the browser set multipart/form-data with its boundary.
    if (typeof config.headers.delete === "function") {
      config.headers.delete("Content-Type");
    } else {
      delete config.headers["Content-Type"];
    }
  }
  return config;
});

function unwrap(body) {
  if (body && typeof body === "object" && "success" in body && "data" in body) {
    return body.data;
  }
  return body;
}

// One refresh at a time. Concurrent 401s wait on the same promise (the queue).
let refreshPromise = null;

async function refreshTokens() {
  const { refreshToken } = useAuthStore.getState();
  if (!refreshToken) throw new Error("No refresh token");
  // Plain axios, so this call never re-enters the interceptors.
  const response = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
  const payload = unwrap(response.data);
  if (!payload?.accessToken) throw new Error("Invalid refresh response");
  useAuthStore.getState().setTokens({
    accessToken: payload.accessToken,
    refreshToken: payload.refreshToken,
  });
  return payload.accessToken;
}

function endSession() {
  useAuthStore.getState().logout();
  redirectToLogin();
}

api.interceptors.response.use(
  (response) => unwrap(response.data),
  async (error) => {
    const original = error.config;
    const status = error.response?.status;

    if (
      status === 401 &&
      original &&
      !original._retry &&
      !AUTH_ROUTES.test(original.url ?? "")
    ) {
      const { accessToken, refreshToken } = useAuthStore.getState();
      // Anonymous visitor: nothing to refresh, no redirect.
      if (!accessToken && !refreshToken) return Promise.reject(error);

      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = refreshTokens().finally(() => {
            refreshPromise = null;
          });
        }
        const newToken = await refreshPromise;
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      } catch {
        endSession();
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
