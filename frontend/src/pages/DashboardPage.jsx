import { useEffect, useMemo, useState } from "react";

const API_BASE = "/api";

function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [developers, setDevelopers] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [projectManagers, setProjectManagers] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchDashboardData() {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    try {
      setLoading(true);
      setError("");

      let dashboardUrl = "";
      if (role === "admin") {
        dashboardUrl = `${API_BASE}/admin/dashboard`;
      } else if (role === "manager") {
        const managerId = localStorage.getItem("projectManagerID");
        dashboardUrl = `${API_BASE}/manager_dashboard/${managerId}`;
      }

      const headers = { Authorization: `Bearer ${token}` };

      const [dashboardRes, projectsRes, developersRes, tasksRes, managersRes, transactionsRes] =
        await Promise.all([
          dashboardUrl ? fetch(dashboardUrl, { headers }) : Promise.resolve(null),
          fetch(`${API_BASE}/projects`, { headers }),
          fetch(`${API_BASE}/developers`, { headers }),
          fetch(`${API_BASE}/project_tasks`, { headers }),
          fetch(`${API_BASE}/project-managers`, { headers }),
          fetch(`${API_BASE}/transaction_report`, { headers }),
        ]);

      // Auth Check
      for (const res of [dashboardRes, projectsRes, developersRes, tasksRes, managersRes, transactionsRes]) {
        if (res && res.status === 401) {
          localStorage.clear();
          window.location.href = "/login";
          return;
        }
      }
      
      const dashboardData = dashboardRes ? await dashboardRes.json() : {};
      const projectsData = await projectsRes.json();
      const developersData = await developersRes.json();
      const tasksData = await tasksRes.json();
      const managersData = await managersRes.json();
      const transactionsData = await transactionsRes.json();

      setProjects(Array.isArray(projectsData) ? projectsData : []);
      setDevelopers(Array.isArray(developersData) ? developersData : []);
      setProjectManagers(Array.isArray(managersData) ? managersData : []);
      setTransactions(Array.isArray(transactionsData) ? transactionsData : []);

      if (dashboardData && Object.keys(dashboardData).length > 0) {
        setTasks(dashboardData.recentActivity || []);
      } else {
        setTasks(Array.isArray(tasksData) ? tasksData : []);
      }

    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError(err.message || "Dashboard data load failed.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const stats = useMemo(() => {
    const completedTasks = tasks.filter(
      (t) => (t.status || "").toLowerCase() === "completed" || (t.status || "").toLowerCase() === "success"
    ).length;

    const activePMs = projectManagers.filter(
      (m) => (m.status || "").toLowerCase() === "active"
    ).length;

    return {
      totalProjects: projects.length,
      totalDevelopers: developers.length,
      totalTasks: tasks.length,
      totalManagers: projectManagers.length,
      totalTransactions: transactions.length,
      completedTasks,
      activePMs,
    };
  }, [projects, developers, tasks, projectManagers, transactions]);

  function getStatusClass(status) {
    const val = (status || "").toLowerCase();
    if (val === "completed" || val === "success" || val === "active") return "status-badge active-status";
    if (val === "in progress" || val === "pending") return "status-badge progress-status";
    return "status-badge inactive-status";
  }

  return (
    <main className="custom-page-container">
      <style>{styles}</style>

      {/* HERO SECTION */}
      <section className="page-hero">
        <div>
          <p className="page-eyebrow">Project Tracking System</p>
          <h1>Dashboard Overview</h1>
          <p className="page-subtitle">
            Centralized monitoring of your projects, resources, managers, and system activities.
          </p>
        </div>

        <button className="primary-btn" onClick={fetchDashboardData}>
          Refresh Dashboard
        </button>
      </section>

      {/* STATES */}
      {loading && <div className="state-card info">Loading live analytics...</div>}
      {error && <div className="state-card error">{error}</div>}

      {/* METRICS SUMMARY GRID - Flexible wrapping layout */}
      <section className="summary-grid">
        <div className="summary-card">
          <p>Total Projects</p>
          <h3>{stats.totalProjects}</h3>
        </div>
        <div className="summary-card">
          <p>Project Managers</p>
          <h3>{stats.totalManagers} <span className="sub-stat">({stats.activePMs} Active)</span></h3>
        </div>
        <div className="summary-card">
          <p>Total Developers</p>
          <h3>{stats.totalDevelopers}</h3>
        </div>
        <div className="summary-card">
          <p>System Tasks</p>
          <h3>{stats.totalTasks} <span className="sub-stat">({stats.completedTasks} Done)</span></h3>
        </div>
        <div className="summary-card">
          <p>Transactions Logged</p>
          <h3>{stats.totalTransactions}</h3>
        </div>
      </section>

      {/* TWO COLUMN GRID FOR BOARDS - Gives more width to tables */}
      <section className="dashboard-grid">
        
        {/* PROJECTS PANEL */}
        <div className="panel-card">
          <div className="panel-head">
            <h2>Recent Projects</h2>
            <p>Latest tracked workflows</p>
          </div>
          <div className="table-wrapper custom-scrollbar">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Project Name</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {projects.length === 0 ? (
                  <tr><td colSpan="2" className="empty-row">No projects found</td></tr>
                ) : (
                  projects.map((p) => (
                    <tr key={p.projectID}>
                      <td><strong>{p.projectName}</strong></td>
                      <td><span className={getStatusClass(p.status)}>{p.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* TASKS PANEL */}
        <div className="panel-card">
          <div className="panel-head">
            <h2>Latest Tasks</h2>
            <p>Assigned requirements updates</p>
          </div>
          <div className="table-wrapper custom-scrollbar">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {tasks.length === 0 ? (
                  <tr><td colSpan="2" className="empty-row">No tasks discovered</td></tr>
                ) : (
                  tasks.map((t, idx) => (
                    <tr key={idx}>
                      <td><strong>{t.taskName}</strong></td>
                      <td><span className={getStatusClass(t.status)}>{t.status || "Pending"}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* PROJECT MANAGERS PANEL */}
        <div className="panel-card">
          <div className="panel-head">
            <h2>Project Managers</h2>
            <p>Active administrators list</p>
          </div>
          <div className="table-wrapper custom-scrollbar">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {projectManagers.length === 0 ? (
                  <tr><td colSpan="3" className="empty-row">No managers records</td></tr>
                ) : (
                  projectManagers.map((m) => (
                    <tr key={m.projectManagerID}>
                      <td><strong>{m.projectManagerName}</strong></td>
                      <td className="text-muted">{m.email}</td>
                      <td><span className={getStatusClass(m.status)}>{m.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* DEVELOPERS PANEL */}
        <div className="panel-card">
          <div className="panel-head">
            <h2>Developers Crew</h2>
            <p>Assigned engineering profiles</p>
          </div>
          <div className="table-wrapper custom-scrollbar">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {developers.length === 0 ? (
                  <tr><td colSpan="3" className="empty-row">No engineering profiles</td></tr>
                ) : (
                  developers.map((d) => (
                    <tr key={d.developerID}>
                      <td className="text-muted">#{d.developerID}</td>
                      <td><strong>{d.developerName}</strong></td>
                      <td>{d.email || "N/A"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* TRANSACTION LOG PANEL - Spans full width */}
        <div className="panel-card full-span">
          <div className="panel-head">
            <h2>Recent Transactions</h2>
            <p>System audit trail records</p>
          </div>
          <div className="table-wrapper custom-scrollbar">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Task Name</th>
                  <th>Project Name</th>
                  <th>Developer</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {transactions.length === 0 ? (
                  <tr><td colSpan="5" className="empty-row">No activity logged yet</td></tr>
                ) : (
                  transactions.map((tx, idx) => (
                    <tr key={idx}>
                      <td className="text-muted">#{tx.transactionId}</td>
                      <td><strong>{tx.taskName || "N/A"}</strong></td>
                      <td>{tx.projectName || "N/A"}</td>
                      <td>{tx.developerName || "N/A"}</td>
                      <td><span className={getStatusClass(tx.status)}>{tx.status || "Success"}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </section>
    </main>
  );
}

const styles = `
* {
  box-sizing: border-box;
}

.custom-page-container {
  min-height: 100vh;
  padding: 28px;
  background:
    radial-gradient(circle at top right, rgba(37, 99, 235, 0.12), transparent 22%),
    linear-gradient(180deg, #eff6ff 0%, #f8fafc 100%);
  font-family: Inter, system-ui, sans-serif;
  color: #0f172a;
}

.page-hero {
  max-width: 1200px;
  margin: 0 auto 30px;
  padding: 30px 36px;
  border-radius: 24px;
  background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #2563eb 100%);
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  box-shadow: 0 15px 35px rgba(37, 99, 235, 0.2);
}

.page-eyebrow {
  margin: 0 0 10px;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #bfdbfe;
}

.page-hero h1 {
  margin: 0;
  font-size: 36px;
  font-weight: 800;
}

.page-subtitle {
  margin: 10px 0 0;
  color: #dbeafe;
  font-size: 15px;
}

.primary-btn {
  border: none;
  border-radius: 12px;
  padding: 12px 20px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 1px solid rgba(255,255,255,0.3);
}
.primary-btn:hover { 
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px); 
}

.state-card {
  max-width: 1200px;
  margin: 0 auto 16px;
  padding: 16px 20px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
}
.state-card.info { background: #dbeafe; color: #1d4ed8; }
.state-card.error { background: #fef2f2; color: #b91c1c; }

/* SUMMARY GRID - Auto fitting for spacious layout */
.summary-grid {
  max-width: 1200px;
  margin: 0 auto 30px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.summary-card {
  background: #fff;
  border-radius: 20px;
  padding: 24px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.04);
  border: 1px solid #e2e8f0;
  position: relative;
  overflow: hidden;
}

/* Beautiful Top Border Accent on Cards */
.summary-card::before {
  content: "";
  position: absolute;
  top: 0; left: 0; right: 0; height: 4px;
  background: linear-gradient(90deg, #3b82f6, #1d4ed8);
}

.summary-card p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
  font-weight: 700;
  text-transform: uppercase;
}

.summary-card h3 {
  margin: 12px 0 0;
  font-size: 34px;
  font-weight: 800;
  color: #0f172a;
}

.sub-stat {
  font-size: 14px;
  font-weight: 500;
  color: #94a3b8;
}

/* DASHBOARD GRID - 2 Columns so tables are properly visible */
.dashboard-grid {
  max-width: 1200px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
}
.full-span {
  grid-column: 1 / -1;
}

.panel-card {
  background: #fff;
  border-radius: 20px;
  box-shadow: 0 10px 30px rgba(15, 23, 42, 0.04);
  border: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
}

.panel-head {
  padding: 22px 24px;
  border-bottom: 1px solid #f1f5f9;
}

.panel-head h2 { margin: 0; font-size: 18px; font-weight: 800; color: #1e293b; }
.panel-head p { margin: 6px 0 0; color: #64748b; font-size: 13px; }

/* INTERNAL SCROLLBAR FOR TABLES */
.table-wrapper { 
  max-height: 340px; 
  overflow-y: auto; 
}
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: #f8fafc;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

/* Sticky Header inside scrollable table */
.data-table thead th {
  position: sticky;
  top: 0;
  text-align: left;
  padding: 14px 20px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
  z-index: 10;
}

.data-table tbody td {
  padding: 16px 20px;
  border-bottom: 1px solid #f1f5f9;
  font-size: 14px;
  vertical-align: middle;
  color: #334155;
}

.data-table tbody tr:hover { 
  background: #f8fafc; 
}

.empty-row {
  text-align: center;
  color: #94a3b8;
  padding: 30px 16px !important;
  font-size: 14px;
}

.text-muted { color: #64748b; font-size: 13px; }

/* Distinctive Badges */
.status-badge {
  padding: 5px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  display: inline-block;
  white-space: nowrap;
}
.active-status { background-color: #dcfce7; color: #166534; }
.progress-status { background-color: #dbeafe; color: #1d4ed8; }
.inactive-status { background-color: #f1f5f9; color: #475569; }

/* Responsiveness */
@media (max-width: 900px) {
  .dashboard-grid { grid-template-columns: 1fr; }
  .full-span { grid-column: 1; }
  .page-hero { flex-direction: column; align-items: flex-start; }
}

@media (max-width: 600px) {
  .custom-page-container { padding: 16px; }
  .summary-grid { grid-template-columns: 1fr; }
}
`;

export default DashboardPage;