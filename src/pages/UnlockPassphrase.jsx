import { useEffect, useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { loadOrDeriveStorageKey } from "../helper/loadOrDeriveStorageKey";
import { loadIdentity } from "../E2E/E2E-PHASE-II/loadIdentity";
import { useAuth } from "../auth/AuthProvider";
import "./auth.css";

export default function UnlockPassphrase() {
  const [show, setShow] = useState(false);
  const [passphrase, setPassphrase] = useState("");
  const [error, setError] = useState(false);

  const {
    setStorageKey,
    setIsAuthenticated,
    storageKey,
    userId,
    setUserId,
    setdeviceId,
    deviceId,
  } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    async function checkSession() {
      const res = await fetch("http://localhost:3000/me", {
        credentials: "include",
      });

      if (!res.ok) return;

      const data = await res.json(); // ✅ IMPORTANT
      setUserId(data.userId); // ✅ now correct
      setdeviceId(data.deviceId);
      setIsAuthenticated(true);
    }

    checkSession();
  }, [setIsAuthenticated, setUserId]);

  async function handleUnlock() {
    try {
      if (!userId) throw new Error("User not loaded");
      const normalized = passphrase.trim().replace(/\s+/g, " ");
      if (!normalized) throw new Error();
      console.log(userId, deviceId);
      const derivedKey = await loadOrDeriveStorageKey(normalized, userId);
      console.log(derivedKey);
      await loadIdentity(derivedKey, userId, deviceId);

      setStorageKey(derivedKey);
      setPassphrase("");

      navigate("/app");
    } catch {
      setError(true);
    }
  }

  // ✅ Redirect AFTER hooks are declared
  if (storageKey) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Unlock your data</h1>

        <div className="auth-form">
          <div className="input-wrapper">
            <input
              placeholder="Enter your recovery passphrase"
              type={show ? "text" : "password"}
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              autoComplete="off"
            />

            <button
              type="button"
              className="eye-btn"
              onClick={() => setShow((s) => !s)}
            >
              {show ? "Hide" : "Show"}
            </button>
          </div>

          <button onClick={handleUnlock}>Unlock</button>
        </div>

        {error && <p style={{ color: "red" }}>Incorrect passphrase.</p>}
      </div>
    </div>
  );
}
