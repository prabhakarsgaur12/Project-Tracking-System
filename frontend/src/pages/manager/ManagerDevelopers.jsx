import { useEffect, useMemo, useState } from "react";
import "./ManagerDevelopers.css";

const API_BASE = "http://127.0.0.1:8000";

const EMPTY_FORM = {
  developerName: "",
  email: "",
  mobileNo: "",
  password: "",
  status: "Active",
};

function ManagerDevelopers() {
  const [developers, setDevelopers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedDeveloper, setSelectedDeveloper] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);

  function resetForm() {
    setFormData(EMPTY_FORM);
    setIsEditing(false);
    setSelectedDeveloper(null);
    setShowForm(false);
    setError("");
    setSuccessMsg("");
  }

  // ===========================
  // FETCH DEVELOPERS
  // ===========================
  async function fetchDevelopers() {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE}/manager/developers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to fetch Developers");
      }

      const data = await response.json();
      setDevelopers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDevelopers();
  }, []);

  // ===========================
  // SEARCH
  // ===========================
  const filteredDevelopers = useMemo(() => {
    return developers.filter((developer) =>
      String(developer.developerName || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      String(developer.email || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      String(developer.mobileNo || "").includes(searchTerm)
    );
  }, [developers, searchTerm]);

  // ===========================
  // SUMMARY
  // ===========================
  const totalDevelopers = developers.length;

  const activeDevelopers = developers.filter(
    (developer) => (developer.status || "").toLowerCase() === "active"
  ).length;

  const inactiveDevelopers = developers.filter(
    (developer) => (developer.status || "").toLowerCase() === "inactive"
  ).length;

  // ===========================
  // HANDLE CHANGE
  // ===========================
  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  }

  // ===========================
  // EDIT
  // ===========================
  function handleEdit(developer) {
    setIsEditing(true);
    setSelectedDeveloper(developer);
    setFormData({
      developerName: developer.developerName,
      email: developer.email,
      mobileNo: developer.mobileNo,
      password: "",
      status: developer.status,
    });
    setShowForm(true);
  }

  // ===========================
  // DELETE
  // ===========================
  async function handleDelete(developerID) {
    if (!window.confirm("Delete this Developer?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE}/manager/developers/${developerID}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.detail || "Unable to delete developer.");
      }

      setSuccessMsg("Developer deleted successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      fetchDevelopers();
    } catch (err) {
      setError(err.message || "Unable to delete developer.");
      setTimeout(() => setError(""), 3000);
    }
  }

  // ===========================
  // SAVE / UPDATE
  // ===========================
  async function handleSubmit(e) {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const url = isEditing
      ? `${API_BASE}/manager/developers/${selectedDeveloper.developerID}`
      : `${API_BASE}/manager/developers`;

    const method = isEditing ? "PUT" : "POST";
    const dataToSend = { ...formData };
    
    if (isEditing) {
      delete dataToSend.password;
    }

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(dataToSend),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.detail || "Failed to save developer.");
      }

      setSuccessMsg(isEditing ? "Developer updated successfully." : "Developer added successfully.");
      setTimeout(() => setSuccessMsg(""), 3000);
      fetchDevelopers();
      resetForm();
    } catch (err) {
      setError(err.message || "Unable to save developer.");
      setTimeout(() => setError(""), 3000);
    }
  }

  // ===========================
  // STATUS BADGE
  // ===========================
  function getStatusClass(status) {
    switch ((status || "").toLowerCase()) {
      case "active":
        return "status active";
      case "inactive":
        return "status inactive";
      default:
        return "status";
    }
  }

  return (
    <main className="manager-developers">
      {/* HERO */}
      <section className="page-hero">
        <div>
          <p className="page-tag">Project Tracking System</p>
          <h1>Developers</h1>
          <p>Manage developers assigned to your projects.</p>
        </div>
        <button
          className="primary-btn"
          onClick={() => {
            setShowForm(true);
          }}
        >
          + Add Developer
        </button>
      </section>

      {/* SUMMARY */}
      <section className="summary-grid">
        <div className="summary-card">
          <h5>Total Developers</h5>
          <h2>{totalDevelopers}</h2>
        </div>
        <div className="summary-card">
          <h5>Active</h5>
          <h2>{activeDevelopers}</h2>
        </div>
        <div className="summary-card">
          <h5>Inactive</h5>
          <h2>{inactiveDevelopers}</h2>
        </div>
      </section>

      {/* SEARCH */}
      <section className="toolbar">
        <input
          type="text"
          placeholder="Search Developer..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </section>

      {loading && <div className="message-card">Loading Developers...</div>}
      {error && <div className="error-card">{error}</div>}
      {successMsg && <div className="success-card">{successMsg}</div>}

      {/* ===========================
          ADD / UPDATE FORM
      ============================ */}
      {showForm && (
        <section className="form-card">
          <div className="card-head">
            <div>
              <h2>{isEditing ? "Update Developer" : "Add Developer"}</h2>
              <p>Fill developer information below.</p>
            </div>
          </div>
          <form className="developer-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* Developer Name */}
              <label className="form-field">
                <span>Developer Name</span>
                <input
                  type="text"
                  name="developerName"
                  value={formData.developerName}
                  onChange={handleChange}
                  required
                />
              </label>

              {/* Email */}
              <label className="form-field">
                <span>Email</span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </label>

              {/* Mobile */}
              <label className="form-field">
                <span>Mobile Number</span>
                <input
                  type="text"
                  name="mobileNo"
                  value={formData.mobileNo}
                  onChange={handleChange}
                  required
                />
              </label>

              {/* Password */}
              {!isEditing && (
                <label className="form-field">
                  <span>Password</span>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </label>
              )}

              {/* Status */}
              <label className="form-field">
                <span>Status</span>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </label>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
              <button type="submit" className="primary-btn">
                {isEditing ? "Update Developer" : "Save Developer"}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ===========================
          DEVELOPERS TABLE
      ============================ */}
      <section className="table-card">
        <div className="card-head">
          <div>
            <h2>Developers</h2>
            <p>
              Showing {filteredDevelopers.length} of {developers.length} Developers
            </p>
          </div>
        </div>
        <div className="table-wrapper">
          <table className="developer-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Mobile</th>
                <th>Status</th>
                <th width="200">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredDevelopers.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-row">
                    No Developers Found
                  </td>
                </tr>
              ) : (
                filteredDevelopers.map((developer) => (
                  <tr key={developer.developerID}>
                    <td>{developer.developerID}</td>
                    <td>{developer.developerName}</td>
                    <td>{developer.email}</td>
                    <td>{developer.mobileNo}</td>
                    <td>
                      <span className={getStatusClass(developer.status)}>
                        {developer.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="edit-btn"
                        onClick={() => handleEdit(developer)}
                      >
                        Edit
                      </button>
                      <button
                        className="delete-btn"
                        onClick={() => handleDelete(developer.developerID)}
                      >
                        Delete
                      </button>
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

export default ManagerDevelopers;