import { useEffect, useMemo, useState } from "react";
import "./ManagerReports.css";

const API_BASE = "http://127.0.0.1:8000";

function ManagerReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ===============================
  // FETCH REPORTS
  // ===============================
  async function fetchReports() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");
      const projectManagerID = localStorage.getItem("projectManagerID");

      const response = await fetch(
        `${API_BASE}/manager/reports?projectManagerID=${projectManagerID}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to load reports");
      }

      const data = await response.json();
      console.log("Data from API:", data);

      // Backend se jo list aayegi usko seedha reports state me daal denge
      setReports(Array.isArray(data) ? data : []);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReports();
  }, []);

  // ===============================
  // SMART CALCULATIONS (FRONTEND)
  // ===============================

  // 1. SUMMARY
  const summary = useMemo(() => {
    return {
      totalProjects: new Set(reports.map((r) => r.projectName).filter(Boolean)).size,
      totalTasks: reports.length,
      completedTasks: reports.filter((r) => (r.status || "").toLowerCase() === "completed").length,
      pendingTasks: reports.filter((r) => (r.status || "").toLowerCase() === "pending").length,
      totalDevelopers: new Set(reports.map((r) => r.developerName).filter(Boolean)).size,
    };
  }, [reports]);

  // 2. PROJECT-WISE STATS
  const projectStats = useMemo(() => {
    const map = {};
    reports.forEach((r) => {
      const pName = r.projectName || "Unknown Project";
      if (!map[pName]) {
        map[pName] = { name: pName, totalTasks: 0, completedTasks: 0, pendingTasks: 0, inProgressTasks: 0 };
      }
      map[pName].totalTasks += 1;
      
      const st = (r.status || "").toLowerCase();
      if (st === "completed" || st === "success") map[pName].completedTasks += 1;
      else if (st === "pending") map[pName].pendingTasks += 1;
      else map[pName].inProgressTasks += 1;
    });

    return Object.values(map).map((p) => ({
      ...p,
      completionPercentage: p.totalTasks > 0 ? Math.round((p.completedTasks / p.totalTasks) * 100) : 0,
    }));
  }, [reports]);

  // 3. DEVELOPER PERFORMANCE
  const developerStats = useMemo(() => {
    const map = {};
    reports.forEach((r) => {
      const dName = r.developerName || "Unassigned";
      if (!map[dName]) {
        map[dName] = { name: dName, assigned: 0, completed: 0, pending: 0, inProgress: 0 };
      }
      map[dName].assigned += 1;
      
      const st = (r.status || "").toLowerCase();
      if (st === "completed" || st === "success") map[dName].completed += 1;
      else if (st === "pending") map[dName].pending += 1;
      else map[dName].inProgress += 1;
    });
    return Object.values(map);
  }, [reports]);

  // 4. RECENT ACTIVITY
  const recentActivity = useMemo(() => {
    return [...reports]
      .sort((a, b) => new Date(b.startDate || 0) - new Date(a.startDate || 0))
      .slice(0, 10);
  }, [reports]);

  // 5. OVERDUE TASKS
  const overdueTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return reports
      .filter((r) => {
        const st = (r.status || "").toLowerCase();
        if (st === "completed" || st === "success") return false; 
        
        // Ensure checking both endDate and dueDate keys
        const rawDate = r.endDate || r.dueDate || r.due_date;
        if (!rawDate) return false;
        
        const taskEndDate = new Date(rawDate);
        return taskEndDate < today;
      })
      .map((r) => {
        const rawDate = r.endDate || r.dueDate || r.due_date;
        const taskEndDate = new Date(rawDate);
        const diffTime = Math.abs(today - taskEndDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        return { ...r, formattedDate: rawDate, daysLate: diffDays };
      });
  }, [reports]);

  // ===============================
  // STATUS BADGE HANDLER
  // ===============================
  function getStatusClass(status) {
    switch ((status || "").toLowerCase()) {
      case "completed":
      case "success":
        return "status completed";
      case "pending":
        return "status pending";
      case "in progress":
      case "active":
        return "status progress";
      default:
        return "status";
    }
  }

  // ===============================
  // EXPORT CSV
  // ===============================
  function exportCSV() {
    if (projectStats.length === 0) {
      alert("No data available.");
      return;
    }

    const headers = ["Project Name", "Total Tasks", "Completed", "Pending", "In Progress", "Completion Percentage"];
    const rows = projectStats.map((p) => [
      p.name, p.totalTasks, p.completedTasks, p.pendingTasks, p.inProgressTasks, `${p.completionPercentage}%`
    ]);

    const csv = [headers, ...rows].map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Project_Report.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <main className="manager-reports">
      {/* ================= HERO ================= */}
      <section className="page-hero">
        <div>
          <p className="page-tag">Project Tracking System</p>
          <h1>Manager Reports</h1>
          <p>Comprehensive overview of projects, developers, and tasks.</p>
        </div>
      </section>

      {loading && <div className="message-card">Loading Reports...</div>}
      {error && <div className="error-card">{error}</div>}

      {!loading && !error && (
        <>
          {/* ================= SUMMARY STATS ================= */}
          <section className="summary-grid">
            <div className="summary-card">
              <h5>Total Projects</h5>
              <h2>{summary.totalProjects}</h2>
            </div>
            <div className="summary-card">
              <h5>Total Tasks</h5>
              <h2>{summary.totalTasks}</h2>
            </div>
            <div className="summary-card">
              <h5>Completed</h5>
              <h2 style={{ color: "#05cd99" }}>{summary.completedTasks}</h2>
            </div>
            <div className="summary-card">
              <h5>Pending</h5>
              <h2 style={{ color: "#ffb547" }}>{summary.pendingTasks}</h2>
            </div>
            <div className="summary-card">
              <h5>Developers</h5>
              <h2>{summary.totalDevelopers}</h2>
            </div>
          </section>

          {/* ================= PROJECT-WISE REPORT ================= */}
          <section className="table-card">
            <div className="card-head">
              <h2>📋 Project-wise Report</h2>
            </div>
            <div className="table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Total Tasks</th>
                    <th>Completed</th>
                    <th>Pending</th>
                    <th>In Progress</th>
                    <th>% Completed</th>
                  </tr>
                </thead>
                <tbody>
                  {projectStats.length === 0 ? (
                    <tr><td colSpan="6" className="empty-row">No Projects Found</td></tr>
                  ) : (
                    projectStats.map((p, i) => (
                      <tr key={i}>
                        <td><strong>{p.name}</strong></td>
                        <td>{p.totalTasks}</td>
                        <td>{p.completedTasks}</td>
                        <td>{p.pendingTasks}</td>
                        <td>{p.inProgressTasks}</td>
                        <td>{p.completionPercentage}%</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* ================= DEVELOPER PERFORMANCE ================= */}
          <section className="table-card">
            <div className="card-head">
              <h2>👨‍💻 Developer Performance</h2>
            </div>
            <div className="table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Developer</th>
                    <th>Assigned Tasks</th>
                    <th>Completed</th>
                    <th>Pending</th>
                    <th>In Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {developerStats.length === 0 ? (
                    <tr><td colSpan="5" className="empty-row">No Developers Found</td></tr>
                  ) : (
                    developerStats.map((d, i) => (
                      <tr key={i}>
                        <td><strong>{d.name}</strong></td>
                        <td>{d.assigned}</td>
                        <td>{d.completed}</td>
                        <td>{d.pending}</td>
                        <td>{d.inProgress}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* ================= RECENT ACTIVITY ================= */}
          <section className="table-card">
            <div className="card-head">
              <h2>📅 Recent Activity</h2>
            </div>
            <div className="table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Start Date</th>
                    <th>Task</th>
                    <th>Project</th>
                    <th>Developer</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.length === 0 ? (
                    <tr><td colSpan="5" className="empty-row">No Activity Found</td></tr>
                  ) : (
                    recentActivity.map((r, i) => (
                      <tr key={i}>
                        <td>{r.startDate || "-"}</td>
                        <td>{r.taskName || "-"}</td>
                        <td>{r.projectName || "-"}</td>
                        <td>{r.developerName || "-"}</td>
                        <td>
                          <span className={getStatusClass(r.status)}>{r.status}</span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* ================= OVERDUE TASKS ================= */}
          <section className="table-card">
            <div className="card-head">
              <h2>⚠️ Overdue Tasks</h2>
            </div>
            <div className="table-wrapper">
              <table className="report-table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Project</th>
                    <th>Developer</th>
                    <th>Due Date</th>
                    <th>Days Late</th>
                  </tr>
                </thead>
                <tbody>
                  {overdueTasks.length === 0 ? (
                    <tr><td colSpan="5" className="empty-row">Great! No Overdue Tasks</td></tr>
                  ) : (
                    overdueTasks.map((r, i) => (
                      <tr key={i}>
                        <td>{r.taskName || "-"}</td>
                        <td>{r.projectName || "-"}</td>
                        <td>{r.developerName || "-"}</td>
                        <td style={{ color: "red" }}>
                          {r.formattedDate ? r.formattedDate.split("T")[0] : "-"}
                        </td>
                        <td><strong>{r.daysLate} Days</strong></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* ================= ACTION BUTTONS ================= */}
          <section className="report-actions">
            <button className="primary-btn" onClick={fetchReports}>
              Refresh Data
            </button>
            <button className="success-btn" onClick={exportCSV}>
              Export CSV
            </button>
            <button className="secondary-btn" onClick={() => window.print()}>
              Print
            </button>
          </section>
        </>
      )}
    </main>
  );
}

export default ManagerReports;