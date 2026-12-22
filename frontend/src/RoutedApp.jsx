import { useEffect, useState } from "react";
import { BrowserRouter, useLocation, useNavigate } from "react-router-dom";
import AppRoutes from "./routes/AppRoutes";
import LoginPage from "./pages/LoginPage";
import ManagePage from "./pages/ManagePage";
import { loadSavedAuth, saveAuth, clearAuth, getAccessTokenExpiry, refreshAuthTokens, getSession } from "./utils/auth";
import { apiBaseUrl } from "./config/api";
import { useRealStates } from "./hooks/useRealStates";
import { useRealStateManager } from "./hooks/useRealStateManager";

export default function RoutedAppShell() {
  return <BrowserRouter><RoutedApp /></BrowserRouter>;
}

function RoutedApp() {
  const [tokens, setTokens] = useState(loadSavedAuth);
  const [authLoading, setAuthLoading] = useState(true);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { realStates, loading, setRealStates } = useRealStates(tokens, setTokens);
  const pathname = location.pathname.replace(/\/+$/, "") || "/";
  const isManagePage = pathname === "/manage";
  const manager = useRealStateManager(tokens, setTokens, realStates, setRealStates, location, isManagePage);

  useEffect(() => {
    fetch(`${apiBaseUrl}/health/`).catch(() => null);
  }, []);

  useEffect(() => {
    if (!tokens?.access) return;

    const expiry = getAccessTokenExpiry(tokens.access);
    if (!expiry) return;

    const renewBeforeExpiry = 30 * 1000;
    const delay = Math.max(0, expiry - Date.now() - renewBeforeExpiry);
    const timer = window.setTimeout(async () => {
      try {
        const renewedTokens = await refreshAuthTokens(tokens);
        saveAuth(renewedTokens);
        setTokens(renewedTokens);
      } catch {
        clearAuth();
        setTokens(null);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [tokens, setTokens]);

  useEffect(() => {
    let active = true;
    getSession().then((session) => {
      if (active) setTokens(session);
    }).finally(() => {
      if (active) setAuthLoading(false);
    });
    return () => { active = false; };
  }, []);

  async function handleLogin(event) {
    event.preventDefault();
    setLoginError("");
    try {
      const response = await fetch(`${apiBaseUrl}/auth/login/`, { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(login) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || data.non_field_errors?.[0] || "Login failed.");
      saveAuth(data);
      setTokens(data);
    } catch (error) { setLoginError(error.message); }
  }

  async function logout() {
    await clearAuth();
    setTokens(null);
    navigate("/");
  }

  if (authLoading) {
    return <main className="grid min-h-screen place-items-center bg-slate-50 p-6"><p>Loading...</p></main>;
  }

  if (isManagePage && !tokens) {
    return <LoginPage login={login} setLogin={setLogin} loginError={loginError} onSubmit={handleLogin} />;
  }

  if (isManagePage) {
    return <ManagePage {...manager} tokens={tokens} setTokens={setTokens} user={tokens.user} logout={logout} navigate={navigate} />;
  }

  return <AppRoutes realStates={realStates} loading={loading} onManage={() => navigate("/")} />;
}
