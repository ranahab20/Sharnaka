// localStorage persistence for the session. The auth store
// (src/Store/auth-store.js) is the only writer; read it through the store.

const TOKEN_KEY = "token";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "user";

function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key, value) {
  try {
    if (value === null || value === undefined || value === "") {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // Storage can be unavailable (private mode); the session then lives in memory only.
  }
}

// Access token
export function setToken(token) {
  safeSet(TOKEN_KEY, token);
}

export function getToken() {
  const token = safeGet(TOKEN_KEY);
  return token && token !== "undefined" && token !== "null" ? token : null;
}

export function removeToken() {
  safeSet(TOKEN_KEY, null);
}

// Refresh token
export function setRefreshToken(token) {
  safeSet(REFRESH_TOKEN_KEY, token);
}

export function getRefreshToken() {
  const token = safeGet(REFRESH_TOKEN_KEY);
  return token && token !== "undefined" && token !== "null" ? token : null;
}

export function removeRefreshToken() {
  safeSet(REFRESH_TOKEN_KEY, null);
}

// User
export function setUser(user) {
  safeSet(USER_KEY, user ? JSON.stringify(user) : null);
}

export function getUser() {
  const raw = safeGet(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function removeUser() {
  safeSet(USER_KEY, null);
}

// Whole session
export function readSession() {
  return {
    user: getUser(),
    accessToken: getToken(),
    refreshToken: getRefreshToken(),
  };
}

export function writeSession({ user, accessToken, refreshToken }) {
  if (user !== undefined) setUser(user);
  if (accessToken !== undefined) setToken(accessToken);
  if (refreshToken !== undefined) setRefreshToken(refreshToken);
}

export function logout() {
  removeToken();
  removeRefreshToken();
  removeUser();
}
