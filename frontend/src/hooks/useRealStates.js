import { useEffect, useState } from "react";
import { apiBaseUrl } from "../config/api";

export function useRealStates(tokens, setTokens) {
  const [realStates, setRealStates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const response = await fetchRealStates(tokens, setTokens);
        if (!response.ok) throw new Error("Could not load real states.");
        if (active) setRealStates(await response.json());
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, [tokens, setTokens]);

  return { realStates, loading, error, setRealStates };
}

async function fetchRealStates(tokens, setTokens) {
  if (!tokens?.access) return fetch(`${apiBaseUrl}/real-states/`);

  let response = await fetch(`${apiBaseUrl}/real-states/`, {
    headers: { Authorization: `Bearer ${tokens.access}` },
  });

  if (response.status !== 401) return response;
  return refreshAndRetry(response, tokens, setTokens);
}

async function refreshAndRetry(response, tokens, setTokens) {
  const refresh = await fetch(`${apiBaseUrl}/auth/token/refresh/`, {
    method: "POST",
    credentials: "same-origin",
  });

  if (!refresh.ok) return response;
  const data = await refresh.json();
  setTokens((prev) => ({ ...prev, access: data.access }));
  return fetch(`${apiBaseUrl}/real-states/`, {
    headers: { Authorization: `Bearer ${data.access}` },
  });
}
