import { Routes, Route, Navigate } from "react-router-dom";

import ManagerNavbar from "./ManagerNavbar";

import ManagerDashboard from "./ManagerDashboard";
import ManagerProjects from "./ManagerProjects";
import ManagerTasks from "./ManagerTasks";
import ManagerDevelopers from "./ManagerDevelopers";
import ManagerReports from "./ManagerReports";

function ManagerLayout() {

  return (
    <>

      <ManagerNavbar />

      <Routes>

        <Route
          path="dashboard"
          element={<ManagerDashboard />}
        />

        <Route
          path="projects"
          element={<ManagerProjects />}
        />

        <Route
          path="tasks"
          element={<ManagerTasks />}
        />

        <Route
          path="developers"
          element={<ManagerDevelopers />}
        />

        <Route
          path="reports"
          element={<ManagerReports />}
        />

        {/* Default Route */}

        <Route
          index
          element={
            <Navigate
              to="dashboard"
              replace
            />
          }
        />

      </Routes>

    </>
  );

}

export default ManagerLayout;