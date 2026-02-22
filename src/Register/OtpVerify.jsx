import { useEffect, useState } from "react";
import { useAuth } from "../auth/AuthProvider";
import { useNavigate } from "react-router-dom";
import "./auth.css";

export default function OtpVerify() {
  const { setIsAuthenticated, emaildata, setUserId, setdeviceId } = useAuth();
  const [timeLeft, setTimeLeft] = useState(5 * 60);
  const [otp, setOtp] = useState("");
  const navigate = useNavigate();

  function getDeviceName() {
    const ua = navigator.userAgent;

    if (ua.includes("Windows")) return "Chrome on Windows";
    if (ua.includes("Mac")) return "Chrome on macOS";
    if (ua.includes("Linux")) return "Chrome on Linux";
    if (ua.includes("Android")) return "Android Device";
    if (ua.includes("iPhone")) return "iPhone";

    return "Unknown Device";
  }

  async function registerOtp() {
    try {
      const existingDeviceId = localStorage.getItem(`device_id_${emaildata}`);

      const res = await fetch("http://localhost:3000/otp/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          otp,
          email: emaildata,
          deviceId: existingDeviceId || null,
          deviceName: getDeviceName(),
        }),
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("OTP verification failed");
      }

      const data = await res.json();
      const { userId, deviceId } = data;
      localStorage.setItem(`device_id_${emaildata}`, deviceId);

      setUserId(userId); // ✅ IMPORTANT
      setdeviceId(deviceId);
      setIsAuthenticated(true);

      // 🔹 Check encryption meta per user
      const meta = localStorage.getItem(`storage_key_meta_${userId}`);

      if (meta) {
        navigate("/ok");
      } else {
        navigate("/confirm-passphrase");
      }
    } catch (err) {
      alert("OTP failed");
    }
  }

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Verify code</h1>

        <input
          value={otp}
          maxLength={6}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
        />

        <button onClick={registerOtp} disabled={!otp}>
          Continue
        </button>
      </div>
    </div>
  );
}
