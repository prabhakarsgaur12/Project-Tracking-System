import { useEffect, useState } from "react";

const API_BASE = "/api";

function TransactionReportPage() {
  const [transactionReport, setTransactionReport] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ---------------- FETCH TRANSACTIONS (READ ONLY) ----------------
  async function fetchTransactions() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE}/transaction_report`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.reload();
        return;
      }

      if (!res.ok) {
        throw new Error(`Failed to load transaction report (${res.status})`);
      }

      const data = await res.json();
      setTransactionReport(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || "Failed to load transaction report.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTransactions();
  }, []);

  return (
    <main className="custom-page-container">
      <style>{styles}</style>

      {/* HERO */}
      <section className="page-hero">
        <div>
          <p className="page-eyebrow">Project Tracking System</p>
          <h1>Transaction Report</h1>
          <p className="page-subtitle">
            View read-only transaction records including task, developer, and project details.
          </p>
        </div>

        <div className="hero-actions">
          <button className="primary-btn" onClick={fetchTransactions}>
            Refresh Report
          </button>
        </div>
      </section>

      {/* STATE MESSAGES */}
      {loading && (
        <div className="state-card info">Loading transaction report...</div>
      )}
      {error && <div className="state-card error">{error}</div>}

      {/* SUMMARY */}
      <section className="summary-grid">
        <div className="summary-card">
          <p>Total Transactions</p>
          <h3>{transactionReport.length}</h3>
        </div>
      </section>

      {/* TABLE SECTION */}
      <section className="table-card">
        <div className="table-head">
          <h2>Transaction Report Table</h2>
          <p>Combined data fetched from backend (Read-Only)</p>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Transaction ID</th>
                <th>Task Name</th>
                <th>Developer Name</th>
                <th>Project Name</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {!loading && transactionReport.length === 0 ? (
                <tr>
                  <td colSpan="7" className="empty-row">
                    No transaction records found.
                  </td>
                </tr>
              ) : (
                transactionReport.map((row, index) => (
                  <tr key={`${row.transactionId}-${index}`}>
                    <td>{row.transactionId}</td>
                    <td>{row.taskName || "N/A"}</td>
                    <td>
                      {row.developerName ? (
                        <span>{row.developerName} <small className="text-muted">(ID: {row.developerID})</small></span>
                      ) : "N/A"}
                    </td>
                    <td>{row.projectName || "N/A"}</td>
                    <td>{row.startDate || "N/A"}</td>
                    <td>{row.endDate || "N/A"}</td>
                    <td>
                      <span className={`status-badge ${(row.status || 'pending').toLowerCase().replace(' ', '-')}`}>
                        {row.status || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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
  margin: 0 auto 24px;
  padding: 28px 30px;
  border-radius: 24px;
  background: linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #2563eb 100%);
  color: #fff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.page-eyebrow {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #bfdbfe;
}

.page-hero h1 {
  margin: 0;
  font-size: 34px;
  font-weight: 800;
}

.page-subtitle {
  margin: 10px 0 0;
  color: #dbeafe;
  font-size: 14px;
}

.hero-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.primary-btn {
  border: none;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
}
.primary-btn:hover { 
  transform: translateY(-1px); 
}

.summary-grid {
  max-width: 1200px;
  margin: 0 auto 24px;
  display: grid;
  grid-template-columns: repeat(1, minmax(220px, 1fr));
  gap: 16px;
}

.summary-card {
  background: rgba(255, 255, 255, 0.96);
  border-radius: 24px;
  padding: 22px 24px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
}

.summary-card p {
  margin: 0;
  font-size: 14px;
  color: #64748b;
  font-weight: 600;
}

.summary-card h3 {
  margin: 12px 0 0;
  font-size: 32px;
  font-weight: 800;
  color: #0f172a;
}

.state-card {
  max-width: 1200px;
  margin: 0 auto 16px;
  padding: 14px 18px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
}
.state-card.info { background: #dbeafe; color: #1d4ed8; }
.state-card.error { background: #fef2f2; color: #b91c1c; }

.table-card {
  max-width: 1200px;
  margin: 0 auto 24px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  box-shadow: 0 18px 45px rgba(15, 23, 42, 0.08);
  overflow: hidden;
}

.table-head {
  padding: 22px 24px;
  border-bottom: 1px solid #eef2f7;
}

.table-head h2 { margin: 0; font-size: 22px; }
.table-head p { margin: 6px 0 0; color: #64748b; }

.table-wrapper { overflow-x: auto; }

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 900px;
}

.data-table thead th {
  text-align: left;
  padding: 16px 20px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
  background: #f8fafc;
  border-bottom: 1px solid #e2e8f0;
}

.data-table tbody td {
  padding: 18px 20px;
  border-bottom: 1px solid #eef2f7;
  font-size: 14px;
  vertical-align: middle;
}

.data-table tbody tr:hover {
  background: #f8fbff;
}

.empty-row {
  text-align: center;
  color: #94a3b8;
  padding: 30px !important;
}

.text-muted {
  color: #94a3b8;
  font-size: 12px;
}

/* Status Badges - Made identical to Project Manager style */
.status-badge {
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
  display: inline-block;
  white-space: nowrap;
}
.status-badge.pending { background: #f1f5f9; color: #475569; }
.status-badge.in-progress { background: #dbeafe; color: #1d4ed8; }
.status-badge.completed { background: #dcfce7; color: #166534; }
.status-badge.failed { background: #fee2e2; color: #b91c1c; }

@media (max-width: 768px) {
  .custom-page-container {
    padding: 16px;
  }

  .page-hero {
    padding: 20px;
  }

  .page-hero h1 {
    font-size: 28px;
  }
}
`;

export default TransactionReportPage;