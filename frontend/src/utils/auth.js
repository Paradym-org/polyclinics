import { apiBaseUrl } from "../config/api";

export function loadSavedAuth() {
  return null;
}

export function saveAuth() {}

export async function clearAuth() {
  await fetch(`${apiBaseUrl}/auth/logout/`, {
    method: "POST",
    credentials: "same-origin",
  }).catch(() => null);
}

export function getAccessTokenExpiry(accessToken) {
  try {
    const payload = accessToken.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const decoded = JSON.parse(atob(payload.padEnd(payload.length + (4 - payload.length % 4) % 4, "=")));
    return decoded.exp ? decoded.exp * 1000 : null;
  } catch {
    return null;
  }
}

export async function getSession() {
  const response = await fetch(`${apiBaseUrl}/auth/session/`, {
    credentials: "same-origin",
  });
  if (!response.ok) return null;
  return response.json();
}

export async function refreshAuthTokens(tokens) {
  const response = await fetch(`${apiBaseUrl}/auth/token/refresh/`, {
    method: "POST",
    credentials: "same-origin",
  });
  if (!response.ok) throw new Error("Your session has expired.");
  const data = await response.json();
  return { ...tokens, access: data.access };
}
