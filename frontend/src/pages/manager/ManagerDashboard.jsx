import { useEffect, useState } from "react";
import "./ManagerDashboard.css";

const API_BASE = "http://127.0.0.1:8000";

function ManagerDashboard() {

  const managerName =
    localStorage.getItem("projectManagerName") ||
    "Project Manager";

  const managerID = localStorage.getItem("projectManagerID");

  const [dashboard, setDashboard] = useState({
    totalProjects: 0,
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    totalDevelopers: 0,
    recentActivity: [],
  });

  useEffect(() => {

    if (!managerID) return;

    const token = localStorage.getItem("token");

    fetch(`${API_BASE}/manager_dashboard/${managerID}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data) {
          setDashboard(data);
        }
      })
      .catch((err) => {
        console.error("Failed to fetch manager dashboard:", err);
      });

}, [managerID]);
  return (

    <div className="dashboard-page">

      <section className="dashboard-hero">

        <div>

          <p className="hero-subtitle">
            Project Tracking System
          </p>

          <h1>
            Welcome, {managerName} 👋
          </h1>

          <p>
            Manage your projects, assign tasks and track developer progress.
          </p>

        </div>

      </section>

      <section className="dashboard-cards">

        <div className="dashboard-card">
          <h5>Total Projects</h5>
          <h2>{dashboard.totalProjects}</h2>
        </div>

        <div className="dashboard-card">
          <h5>Total Tasks</h5>
          <h2>{dashboard.totalTasks}</h2>
        </div>

        <div className="dashboard-card">
          <h5>Completed Tasks</h5>
          <h2>{dashboard.completedTasks}</h2>
        </div>

        <div className="dashboard-card">
          <h5>Pending Tasks</h5>
          <h2>{dashboard.pendingTasks}</h2>
        </div>

        <div className="dashboard-card">
          <h5>Developers</h5>
          <h2>{dashboard.totalDevelopers}</h2>
        </div>

      </section>

      <section className="dashboard-table">

        <div className="table-header">
          <h3>Recent Activity</h3>
        </div>

        <table>

          <thead>

            <tr>
              <th>Task</th>
              <th>Developer</th>
              <th>Project</th>
              <th>Status</th>
            </tr>

          </thead>

          <tbody>

            {dashboard.recentActivity.length > 0 ? (

              dashboard.recentActivity.map((item, index) => (

                <tr key={index}>

                  <td>{item.taskName}</td>
                  <td>{item.developerName}</td>
                  <td>{item.projectName}</td>

                  <td>

                    <span
                      className={`status ${
                        item.status === "Completed"
                          ? "completed"
                          : item.status === "Pending"
                          ? "pending"
                          : "progress"
                      }`}
                    >
                      {item.status}
                    </span>

                  </td>

                </tr>

              ))

            ) : (

              <tr>

                <td colSpan="4" style={{ textAlign: "center" }}>
                  No Activity Found
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </section>

    </div>

  );

}

export default ManagerDashboard;