import { NavLink, useNavigate } from "react-router-dom";

const tabs = [
  {
    id: "dashboard",
    label: "Dashboard",
    path: "/manager/dashboard",
  },
  {
    id: "projects",
    label: "Projects",
    path: "/manager/projects",
  },
  {
    id: "tasks",
    label: "Tasks",
    path: "/manager/tasks",
  },
  // {
  //   id: "developers",
  //   label: "Developers",
  //   path: "/manager/developers",
  // },
  {
    id: "reports",
    label: "Reports",
    path: "/manager/reports",
  },
];

function ManagerNavbar() {

  const navigate = useNavigate();

  function handleLogout() {

    localStorage.clear();

    navigate("/");

  }

  const managerName =
    localStorage.getItem("projectManagerName") ||
    "Project Manager";

  return (

    <nav className="navbar">

      {/* Logo */}

      <div className="logo">

        <span className="logo-icon">
          📊
        </span>

        <div>

          <h2>PTS</h2>

          <p>
            Project Manager Panel
          </p>

        </div>

      </div>

      {/* Menu */}

      <div className="menu">

        {tabs.map((tab) => (

          <NavLink
            key={tab.id}
            to={tab.path}
            className={({ isActive }) =>
              `menu-link ${
                isActive ? "menu-link--active" : ""
              }`
            }
          >
            {tab.label}
          </NavLink>

        ))}

      </div>

      {/* Right Side */}

      <div className="right-section">

        <span className="user-name">
          👤 {managerName}
        </span>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          🚪 Logout
        </button>

      </div>

    </nav>

  );

}

export default ManagerNavbar;