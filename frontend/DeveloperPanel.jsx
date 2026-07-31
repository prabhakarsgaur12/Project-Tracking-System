import { useState } from "react";

// import DeveloperNavbar from "./src/components/developer/DeveloperNavbar";
// import DeveloperSidebar from "./src/components/developer/DeveloperSidebar";
import DeveloperNavbar from "./src/components/developer/DeveloperNavbar";
import DeveloperSidebar from "./src/components/developer/DeveloperSidebar";

import DeveloperDashboard from "./DeveloperDashboard";
import MyProjects from "./MyProjects";
import MyTasks from "./MyTasks";
import Profile from "./Profile";
import ChangePassword from "./ChangePassword";

function DeveloperPanel() {

  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <>

      <DeveloperNavbar />

      <DeveloperSidebar
        activeTab={activeTab}
        onNavigate={setActiveTab}
      />

      {activeTab === "dashboard" && (
        <DeveloperDashboard />
      )}

      {activeTab === "projects" && (
        <MyProjects />
      )}

      {activeTab === "tasks" && (
        <MyTasks />
      )}

      {activeTab === "profile" && (
        <Profile />
      )}

      {activeTab === "change-password" && (
        <ChangePassword />
      )}

    </>
  );
}

export default DeveloperPanel;