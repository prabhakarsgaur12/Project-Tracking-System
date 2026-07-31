  import { useState } from "react";
  import { useNavigate } from "react-router-dom";
  import "./LoginPage.css";
const API_BASE = "/api";

  function LoginPage() {

    const navigate = useNavigate();
    const [formData, setFormData] = useState({
      role: "admin",
      username: "",
      password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    function handleChange(e) {
      setFormData({
        ...formData,
        [e.target.name]: e.target.value,
      });
    }

    async function handleLogin(e) {
      e.preventDefault();

      setLoading(true);
      setError("");

      try {

        const response = await fetch(`${API_BASE}/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        });

        const data = await response.json();

        if (response.ok) {

          localStorage.setItem("token", data.access_token);
          localStorage.setItem("role", data.role);

          if (data.developerID) {
            localStorage.setItem("developerID", data.developerID);
          }

          if (data.username) {
            localStorage.setItem("username", data.username);
          }

          if (data.developerName) {
            localStorage.setItem("developerName", data.developerName);
          }

          // Store Project Manager details
          if (data.projectManagerID) {
            localStorage.setItem("projectManagerID", data.projectManagerID);
          }
          if (data.projectManagerName) {
            localStorage.setItem("projectManagerName", data.projectManagerName);
          }

          switch (data.role) {

            case "admin":
              navigate("/admin");
              break;

            case "developer":
              navigate("/developer");
              break;

            case "manager":
              navigate("/manager/dashboard"); // Assuming this route exists
              break;

            default:
              window.location.reload();
          }

        } else {

          setError(data.message || data.detail || "Login Failed");

        }

      } catch (err) {

        setError("Unable to connect to server.");

      }

      setLoading(false);
    }

    return (

      <div className="login-container">

        <div className="login-overlay">

          <div className="login-card">

            <div className="login-header">

              <div className="logo-circle">
                🔒
              </div>

              <h1>Project Tracking System</h1>

              <p>Login to Continue</p>

            </div>

            <form onSubmit={handleLogin}>

              {error && (
                <div className="login-error">
                  {error}
                </div>
              )}

              {/* Login As */}

              <div className="input-group">

                <label>
                  Login As
                </label>

                <div className="input-box">

                  <span className="input-icon">
                    👥
                  </span>

                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    required
                  >

                    <option value="admin">
                      Admin
                    </option>

                    <option value="developer">
                      Developer
                    </option>

                    <option value="manager">
                      Project Manager
                    </option>

                  </select>

                </div>

              </div>

              {/* Username */}

              <div className="input-group">

                <label>
                  Username
                </label>

                <div className="input-box">

                  <span className="input-icon">
                    👤
                  </span>

                  <input
                    type="text"
                    name="username"
                    placeholder="Enter Username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />

                </div>

              </div>

              {/* Password */}

              <div className="input-group">

                <label>
                  Password
                </label>

                <div className="input-box">

                  <span className="input-icon">
                    🔑
                  </span>

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter Password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="eye-btn"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>

                </div>

              </div>

              <div className="login-options">

                <label className="remember">

                  <input type="checkbox" />

                  Remember Me

                </label>

              </div>

              <button
                type="submit"
                className="login-btn"
                disabled={loading}
              >

                {loading ? "Signing In..." : "Login"}

              </button>

            </form>

            <div className="login-footer">

              <p>
                © 2026 Project Tracking System
              </p>

            </div>

          </div>

        </div>

      </div>

    );
  }

  export default LoginPage;