import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";

const tabs = [
  { id: "dashboard", label: "Dashboard", path: "/admin/dashboard" },
  { id: "projects", label: "Projects", path: "/admin/projects" },
  { id: "tasks", label: "Tasks", path: "/admin/tasks" },
  { id: "projectManager", label: "Project Manager", path: "/admin/projectmanager" },
  { id: "developers", label: "Developers", path: "/admin/developers" },
  { id: "reports", label: "Reports", path: "/admin/reports" },
  // { id: "managerProjects", label: "Manager Projects", path: "/admin/managerprojects" },
  // { id: "managerTasks", label: "Manager Tasks", path: "/admin/managertasks" },
];

function Navbar() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.clear();
    navigate("/");
  }

  return (
    <nav className="navbar">
      <div className="logo">
        <span className="logo-icon">📊</span>
        <div>
          <h2>PTS</h2>
          <p>Project Tracking System</p>
        </div>
      </div>

      <div className="menu">
        {tabs.map((tab) => (
          <NavLink
            key={tab.id}
            to={tab.path}
            className={({ isActive }) =>
              `menu-link ${isActive ? "menu-link--active" : ""}`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>

      <div className="right-section">
        <button className="logout-btn" onClick={handleLogout}>
          🚪 Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;