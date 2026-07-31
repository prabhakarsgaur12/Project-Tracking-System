import { Routes, Route, Navigate } from "react-router-dom";
import DeveloperNavbar from "../../components/developer/DeveloperNavbar";
import DeveloperSidebar from "../../components/developer/DeveloperSidebar";
import "./DeveloperLayout.css";

import DeveloperDashboard from "./DeveloperDashboard.jsx";
import MyProjects from "./MyProjects.jsx";
import MyTasks from "./MyTasks.jsx";
import Profile from "./Profile.jsx";
import ChangePassword from "./ChangePassword.jsx";

function DeveloperLayout() {
  return (
    <div className="developer-layout">
      <DeveloperSidebar />

      <div className="developer-main">
        <DeveloperNavbar />

        <div className="developer-content">
          <Routes>
            <Route path="dashboard" element={<DeveloperDashboard />} />
            <Route path="projects" element={<MyProjects />} />
            <Route path="tasks" element={<MyTasks />} />
            <Route path="profile" element={<Profile />} />
            <Route path="change-password" element={<ChangePassword />} />
            {/* Default route for /developer */}
            <Route index element={<Navigate to="dashboard" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default DeveloperLayout;