import { apiBaseUrl } from "../config/api";
import { clearAuth, saveAuth } from "./auth";

export async function authenticatedFetch(url, tokens, setTokens, options = {}) {
  if (!tokens?.access) throw new Error("Please sign in again.");

  let response = await send(url, tokens.access, options);
  if (response.status !== 401) return response;

  const refresh = await fetch(`${apiBaseUrl}/auth/token/refresh/`, {
    method: "POST",
    credentials: "same-origin",
  });

  if (!refresh.ok) {
    await clearAuth();
    setTokens(null);
    throw new Error("Your session has expired. Please sign in again.");
  }

  const refreshed = await refresh.json();
  const nextTokens = { ...tokens, access: refreshed.access };
  saveAuth(nextTokens);
  setTokens(nextTokens);
  return send(url, refreshed.access, options);
}

function send(url, access, options) {
  return fetch(url, {
    ...options,
    credentials: "same-origin",
    headers: { ...options.headers, Authorization: `Bearer ${access}` },
  });
}
