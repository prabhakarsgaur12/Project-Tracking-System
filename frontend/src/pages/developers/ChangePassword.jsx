import { useState } from "react";
import "./ChangePassword.css";

const API_BASE = "http://127.0.0.1:8000";

function ChangePassword() {

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function changePassword(e) {

    e.preventDefault();

    setMessage("");
    setError("");

    if (password !== confirmPassword) {
      setError("Password and Confirm Password do not match.");
      return;
    }

    setLoading(true);

    try {

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_BASE}/developer/change-password`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Password changed successfully.");
        setPassword("");
        setConfirmPassword("");
      } else {
        setError(data.detail || data.message || "Unable to change password.");
      }

    } catch {

      setError("Server connection failed.");

    }

    setLoading(false);
  }

  return (

    <div className="change-password-container">

      <div className="password-card">

        <h2>Change Password</h2>

        <form onSubmit={changePassword}>

          {message && (
            <div className="success-msg">
              {message}
            </div>
          )}

          {error && (
            <div className="error-msg">
              {error}
            </div>
          )}

          <label>New Password</label>

          <input
            type="password"
            placeholder="Enter New Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label>Confirm Password</label>

          <input
            type="password"
            placeholder="Confirm Password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            disabled={loading}
          >
            {loading ? "Updating..." : "Change Password"}
          </button>

        </form>

      </div>

    </div>

  );

}

export default ChangePassword;