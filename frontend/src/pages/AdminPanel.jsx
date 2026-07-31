import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "../components/Navbar";

import DashboardPage from "./DashboardPage";
import ProjectsPage from "./ProjectsPage";
import TasksPage from "./TasksPage";
import DevelopersPage from "./DevelopersPage";
import ReportsPage from "./ReportsPage";
import ProjectManagersPage from "./ProjectManager"; // Corrected import name
// import ManagerProjects from "./manager/ManagerProjects";
// import ManagerTasks from "./manager/ManagerTasks";

function AdminPanel() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="developers" element={<DevelopersPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="projectmanager" element={<ProjectManagersPage />} /> 
        {/* <Route path="managerprojects" element={<ManagerProjects />} />
        <Route path="managertasks" element={<ManagerTasks />} /> */}
        {/* Default route for /admin */}
        <Route index element={<Navigate to="dashboard" replace />} />
      </Routes>
    </>
  );
}

export default AdminPanel;