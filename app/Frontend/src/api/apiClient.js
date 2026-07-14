const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const CSRF_COOKIE_NAME = import.meta.env.VITE_CSRF_COOKIE_NAME || "vendora_csrf";

let accessToken = null;
let refreshPromise = null;


function getCookie(name) {
  if (typeof document === "undefined") {
    return null;
  }

  const encodedName = `${encodeURIComponent(name)}=`;
  const cookie = document.cookie
    .split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(encodedName));

  return cookie ? decodeURIComponent(cookie.slice(encodedName.length)) : null;
}


function getErrorMessage(detail, status) {
  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg || item.message)
      .filter(Boolean)
      .join(" ");
  }

  if (typeof detail === "string") {
    return detail;
  }

  return `API request failed: ${status}`;
}


async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }

  return response.json().catch(() => ({}));
}


function createResponseError(response, body) {
  const error = new Error(getErrorMessage(body?.detail, response.status));
  error.status = response.status;
  return error;
}


async function executeRequest(path, options = {}, includeAuthorization = false) {
  const { headers: optionHeaders = {}, ...fetchOptions } = options;
  const headers = {
    Accept: "application/json",
    ...optionHeaders,
  };

  if (options.body && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  if (includeAuthorization && accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  return fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...fetchOptions,
    headers,
  });
}


export function acceptAccessToken(responseData) {
  accessToken = responseData?.access_token || null;
  return responseData;
}


export function clearAccessToken() {
  accessToken = null;
}


export async function refreshAccessToken() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const csrfToken = getCookie(CSRF_COOKIE_NAME);

    if (!csrfToken) {
      const error = new Error("No active session");
      error.status = 401;
      throw error;
    }

    const response = await executeRequest("/auth/refresh", {
      method: "POST",
      headers: { "X-CSRF-Token": csrfToken },
    });
    const body = await parseResponse(response);

    if (!response.ok) {
      clearAccessToken();
      throw createResponseError(response, body);
    }

    acceptAccessToken(body);
    return body;
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}


export async function requestJson(path, options = {}, { authRequired = false, retry = true } = {}) {
  if (authRequired && !accessToken) {
    await refreshAccessToken();
  }

  let response = await executeRequest(path, options, authRequired);
  let body = await parseResponse(response);

  if (response.status === 401 && authRequired && retry) {
    await refreshAccessToken();
    response = await executeRequest(path, options, true);
    body = await parseResponse(response);
  }

  if (!response.ok) {
    throw createResponseError(response, body);
  }

  return body;
}
