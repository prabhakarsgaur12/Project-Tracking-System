import { useEffect, useState } from "react";

// const API_BASE = "http://127.0.0.1:8000";
const API_BASE = "/api";

const EMPTY_FORM = {
  developerName: "",
  email: "",
  mobileNo: "",
  password: "",
};

function DevelopersPage() {
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [isEditing, setIsEditing] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // ---------------- FETCH DEVELOPERS ----------------
  async function fetchDevelopers() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE}/developers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!res.ok) throw new Error("Failed to fetch developers");

      const data = await res.json();
      setDevelopers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load developers.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDevelopers();
  }, []);

  // ---------------- FORM HELPERS ----------------
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData(EMPTY_FORM);
    setIsEditing(false);
  }

  // ---------------- CREATE ----------------
  async function handleAddDeveloper(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE}/developers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          developerName: formData.developerName,
          email: formData.email,
          mobileNo: formData.mobileNo,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to add developer");
      }

      setSuccessMsg("Developer added successfully.");
      resetForm();
      setShowForm(false);
      fetchDevelopers();
    } catch (err) {
      setError(err.message || "Failed to add developer.");
    }
  }
  // ---------------- DELETE ----------------
  async function handleDeleteDeveloper(developerID) {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete developer ID ${developerID}?`
    );
    if (!confirmDelete) return;

    try {
      setError("");
      setSuccessMsg("");

      const token = localStorage.getItem("token");

      const res = await fetch(`${API_BASE}/developers/${developerID}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to delete developer");
      }

      setSuccessMsg("Developer deleted successfully.");
      fetchDevelopers();
    } catch (err) {
      setError(err.message || "Failed to delete developer.");
    }
  }

  // ---------------- EDIT BUTTON CLICK ----------------
  function handleEditClick(dev) {
    setFormData({
      developerID: dev.developerID,
      developerName: dev.developerName,
      email: dev.email,
      mobileNo: dev.mobileNo,
        status: dev.status || "Active", // Ensure status is part of the form data
      password: "", // Yahan hum empty chhod rahe hain taki naya password type kar sake
    });
    setIsEditing(true);
    setShowForm(true);
    setError("");
    setSuccessMsg("");
  }

  // ---------------- UPDATE ----------------
  // NOTE: backend me PUT /developers/{developerID} route hona chahiye
  async function handleUpdateDeveloper(e) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    try {
      const token = localStorage.getItem("token");

      // Payload create karte waqt condition lagayenge
      const payload = {
        developerID: Number(formData.developerID),
        developerName: formData.developerName,
        email: formData.email,
        mobileNo: formData.mobileNo,
        status: formData.status,
      };

      // Agar user ne naya password daala hai form me, tabhi object me add karenge
      if (formData.password) {
        payload.password = formData.password;
      }

      const res = await fetch(
        `${API_BASE}/developers/${formData.developerID}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.reload();
        return;
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || data.message || "Failed to update developer");
      }

      setSuccessMsg("Developer updated successfully.");
      resetForm();
      setShowForm(false);
      fetchDevelopers();
    } catch (err) {
      setError(
        err.message ||
        "Update failed. Make sure backend PUT /developers/{developerID} exists."
      );
    }
  }

  return (
    <main className="developers-page">
      <style>{styles}</style>

      {/* HERO */}
      <section className="page-hero">
        <div>
          <p className="page-eyebrow">Project Tracking System</p>
          <h1>Developers</h1>
          <p className="page-subtitle">
            Manage developer records from backend API.
          </p>
        </div>

        <div className="hero-actions">
          <button className="primary-btn" onClick={fetchDevelopers}>
            Refresh Developers
          </button>

          <button
            className="secondary-btn"
            onClick={() => {
              if (showForm && !isEditing) {
                setShowForm(false);
                resetForm();
              } else {
                resetForm();
                setShowForm(true);
              }
            }}
          >
            {showForm && !isEditing ? "Close Form" : "+ Add Developer"}
          </button>
        </div>
      </section>

      {/* STATE MESSAGES */}
      {loading && <div className="state-card info">Loading developers...</div>}
      {error && <div className="state-card error">{error}</div>}
      {successMsg && <div className="state-card success">{successMsg}</div>}

      {/* FORM SECTION */}
      {showForm && (
        <section className="form-card">
          <div className="table-head">
            <h2>{isEditing ? "Edit Developer" : "Add Developer"}</h2>
            <p>
              {isEditing
                ? "Update developer details"
                : "Create a new developer record"}
            </p>
          </div>

          <form
            className="developer-form"
            onSubmit={isEditing ? handleUpdateDeveloper : handleAddDeveloper}
          >
            <input
              type="text"
              name="developerName"
              placeholder="Developer Name"
              value={formData.developerName}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="mobileNo"
              placeholder="Mobile No"
              value={formData.mobileNo}
              onChange={handleChange}
              required
            />

            {/* Ye password field ab Add aur Edit dono me dikhega */}
            <input
              type="password"
              name="password"
              placeholder={isEditing ? "New Password (leave blank to keep current)" : "Password"}
              value={formData.password}
              onChange={handleChange}
              required={!isEditing} // Edit karte waqt required nahi hoga
            />

            <div className="form-actions">
              <button type="submit" className="primary-btn">
                {isEditing ? "Update Developer" : "Add Developer"}
              </button>

              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  resetForm();
                  setShowForm(false);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TABLE SECTION */}
      <section className="table-card">
        <div className="table-head">
          <h2>Developers List</h2>
          <p>All developers from developer_master table</p>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Developer ID</th>
                <th>Developer Name</th>
                <th>Email</th>
                <th>Mobile No</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {!loading && developers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="empty-row">
                    No developers found
                  </td>
                </tr>
              ) : (
                developers.map((dev) => (
                  <tr key={dev.developerID}>
                    <td>{dev.developerID}</td>
                    <td>{dev.developerName}</td>
                    <td>{dev.email}</td>
                    <td>{dev.mobileNo}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => handleEditClick(dev)}
                        >
                          Edit
                        </button>
                        <button
                          className="delete-btn"
                          onClick={() => handleDeleteDeveloper(dev.developerID)}
                        >
                          Delete
                        </button>
                      </div>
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

.developers-page {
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

.primary-btn,
.secondary-btn,
.edit-btn,
.delete-btn {
  border: none;
  border-radius: 12px;
  padding: 10px 14px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s ease;
}

.primary-btn {
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: #fff;
}

.primary-btn:hover {
  transform: translateY(-1px);
}

.secondary-btn {
  background: #e2e8f0;
  color: #0f172a;
}

.secondary-btn:hover {
  background: #cbd5e1;
}

.edit-btn {
  background: #facc15;
  color: #1f2937;
}

.delete-btn {
  background: #ef4444;
  color: white;
}

.state-card {
  max-width: 1200px;
  margin: 0 auto 16px;
  padding: 14px 18px;
  border-radius: 14px;
  font-size: 14px;
  font-weight: 600;
}

.state-card.info {
  background: #dbeafe;
  color: #1d4ed8;
}

.state-card.error {
  background: #fef2f2;
  color: #b91c1c;
}

.state-card.success {
  background: #ecfdf5;
  color: #047857;
}

.form-card,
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

.table-head h2 {
  margin: 0;
  font-size: 22px;
}

.table-head p {
  margin: 6px 0 0;
  color: #64748b;
}

.developer-form {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 24px;
}

.developer-form input {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  font-size: 14px;
  outline: none;
}

.developer-form input:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
}

.form-actions {
  grid-column: 1 / -1;
  display: flex;
  gap: 12px;
}

.table-wrapper {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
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
}

.empty-row {
  text-align: center;
  color: #94a3b8;
  padding: 30px !important;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

@media (max-width: 768px) {
  .developers-page {
    padding: 16px;
  }

  .page-hero {
    padding: 20px;
  }

  .page-hero h1 {
    font-size: 28px;
  }

  .developer-form {
    grid-template-columns: 1fr;
  }

  .action-buttons {
    flex-direction: column;
  }
}
`;

export default DevelopersPage;