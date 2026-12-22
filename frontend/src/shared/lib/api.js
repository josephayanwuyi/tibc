const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export function getAccessToken() {
  return localStorage.getItem("tibc_access_token") || sessionStorage.getItem("tibc_access_token");
}

export function getRefreshToken() {
  return localStorage.getItem("tibc_refresh_token") || sessionStorage.getItem("tibc_refresh_token");
}

export function setAuthTokens({ access, refresh }, rememberMe = true) {
  clearAuthTokens();
  const storage = rememberMe ? localStorage : sessionStorage;
  if (access) storage.setItem("tibc_access_token", access);
  if (refresh) storage.setItem("tibc_refresh_token", refresh);
}

export function clearAuthTokens() {
  localStorage.removeItem("tibc_access_token");
  localStorage.removeItem("tibc_refresh_token");
  sessionStorage.removeItem("tibc_access_token");
  sessionStorage.removeItem("tibc_refresh_token");
}

async function tryRefreshToken() {
  const refresh = getRefreshToken();
  if (!refresh) return null;
  const rememberMe = Boolean(localStorage.getItem("tibc_refresh_token"));
  const res = await fetch(`${API_BASE_URL}/auth/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!res.ok) {
    clearAuthTokens();
    return null;
  }
  const data = await res.json();
  setAuthTokens({ access: data.access, refresh: data.refresh || refresh }, rememberMe);
  return data.access;
}

export async function apiRequest(path, options = {}) {
  const { auth = false, body, headers = {}, ...rest } = options;
  const isFormData = body instanceof FormData;
  const reqHeaders = { ...headers };
  if (!isFormData && body !== undefined && !reqHeaders["Content-Type"]) {
    reqHeaders["Content-Type"] = "application/json";
  }

  let token = auth ? getAccessToken() : null;
  if (auth && token) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  const buildFetchOpts = (hdrs) => ({
    ...rest,
    headers: hdrs,
    body: isFormData || typeof body === "string" || body === undefined ? body : JSON.stringify(body),
  });

  let response = await fetch(`${API_BASE_URL}${path}`, buildFetchOpts(reqHeaders));

  if (auth && response.status === 401) {
    const newAccess = await tryRefreshToken();
    if (newAccess) {
      reqHeaders.Authorization = `Bearer ${newAccess}`;
      response = await fetch(`${API_BASE_URL}${path}`, buildFetchOpts(reqHeaders));
    }
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => null);

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";
    if (payload && typeof payload === "object") {
      if (payload.detail) {
        message = payload.detail;
      } else {
        const firstEntry = Object.entries(payload)[0];
        if (firstEntry) {
          const [field, errs] = firstEntry;
          const errText = Array.isArray(errs) ? errs[0] : String(errs);
          message = `${field}: ${errText}`;
        }
      }
    }
    const err = new Error(message);
    err.status = response.status;
    err.payload = payload;
    throw err;
  }

  return payload;
}

export function getApiUrl(path) {
  return `${API_BASE_URL}${path}`;
}
