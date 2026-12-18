import { useCallback, useEffect, useState } from "react";
import api from "../api/api";

function redirectToLogin() {
  window.location.replace("/automation");
}

function isUnauthorized(error) {
  return error?.response?.status === 401 || error?.response?.status === 403;
}

function isSafeAuthorizationUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "accounts.google.com";
  } catch {
    return false;
  }
}

export default function ConnectPage() {
  const [state, setState] = useState({ status: "checking", connection: null, error: "" });
  const [authorizing, setAuthorizing] = useState(false);

  const loadConnection = useCallback(async () => {
    const { data } = await api.get("/google-drive/status");
    setState({ status: "ready", connection: data, error: "" });
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) {
      redirectToLogin();
      return undefined;
    }

    let cancelled = false;

    async function verifyAdministrator() {
      try {
        const { data } = await api.get("/auth/me");
        const admin = data?.admin;

        if (admin?.role !== "admin" || admin.active !== true) {
          if (!cancelled) {
            setState({ status: "denied", connection: null, error: "You do not have permission to manage Google Drive." });
          }
          return;
        }

        await loadConnection();
      } catch (error) {
        if (cancelled) return;

        if (isUnauthorized(error)) {
          redirectToLogin();
          return;
        }

        setState({ status: "error", connection: null, error: "Unable to load the Google Drive connection status." });
      }
    }

    verifyAdministrator();

    return () => {
      cancelled = true;
    };
  }, [loadConnection]);

  async function authorize() {
    if (authorizing) return;

    setAuthorizing(true);
    setState((current) => ({ ...current, error: "" }));

    try {
      const { data } = await api.get("/google-drive/authorize");

      if (!isSafeAuthorizationUrl(data?.authorizationUrl)) {
        throw new Error("Invalid authorization URL");
      }

      window.location.assign(data.authorizationUrl);
    } catch (error) {
      if (isUnauthorized(error)) {
        redirectToLogin();
        return;
      }

      setAuthorizing(false);
      setState((current) => ({
        ...current,
        error: "Unable to start Google Drive authorization. Please try again later."
      }));
    }
  }

  const connection = state.connection;
  const connected = connection?.connected === true;

  if (state.status === "checking") {
    return <main className="connect-page"><p className="connect-state" role="status">Checking access…</p></main>;
  }

  if (state.status === "denied") {
    return <main className="connect-page"><section className="connect-card" aria-labelledby="connect-denied-title"><h1 id="connect-denied-title">Access denied</h1><p>{state.error}</p><a className="connect-secondary-action" href="/automation">Return to the application</a></section></main>;
  }

  if (state.status === "error") {
    return <main className="connect-page"><section className="connect-card" aria-labelledby="connect-error-title"><h1 id="connect-error-title">Connection unavailable</h1><p role="alert">{state.error}</p><a className="connect-secondary-action" href="/automation">Return to the application</a></section></main>;
  }

  return <main className="connect-page">
    <section className="connect-card" aria-labelledby="connect-title">
      <a className="connect-brand" href="/" aria-label="Holistic Healthnook home">
        <img src="/nutrition_logo.jpeg" width="40" height="40" alt="" />
        <span>Holistic Healthnook</span>
      </a>
      <p className="connect-eyebrow">Administrator settings</p>
      <h1 id="connect-title">Google Drive connection</h1>
      <p className="connect-description">Manage the central Google Drive connection used by the Nutrition Automation application.</p>
      <div className={`connect-status ${connected ? "is-connected" : "is-disconnected"}`} role="status">
        <span className="connect-status-dot" aria-hidden="true" />
        <span>{connected ? "Connected" : "Not connected"}</span>
        {connected && connection.accountEmail && <small>{connection.accountEmail}</small>}
      </div>
      {connection?.connectedAt && <p className="connect-date">Connected on {new Date(connection.connectedAt).toLocaleDateString()}</p>}
      {state.error && <p className="connect-error" role="alert">{state.error}</p>}
      <button className="connect-primary-action" type="button" onClick={authorize} disabled={authorizing}>
        {authorizing ? "Opening Google…" : connected ? "Reconnect Google Drive" : "Connect Google Drive"}
      </button>
      <a className="connect-secondary-action" href="/automation/patients">Return to Patients</a>
    </section>
  </main>;
}
