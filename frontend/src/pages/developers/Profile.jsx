import { useEffect, useState } from "react";
import "./Profile.css";

const API_BASE = "http://127.0.0.1:8000";

function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_BASE}/developer/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) setProfile(data);
    } catch (err) {
      console.log("Error loading profile");
    }
    setLoading(false);
  }

  if (loading) return <div className="loader">Loading...</div>;
  if (!profile) return <div>No profile data found.</div>;

  return (
    <div className="profile-page">
      {/* Header Section */}
      <header className="profile-header-clean">
        <div className="avatar-circle">{profile.developerName[0]}</div>
        <div className="header-info">
          <h1>{profile.developerName}</h1>
          <p className="status-badge">{profile.status}</p>
        </div>
      </header>

      {/* Details Grid */}
      <section className="profile-grid">
        <div className="grid-item">
          <label>Developer ID</label>
          <p>{profile.developerID}</p>
        </div>
        <div className="grid-item">
          <label>Email Address</label>
          <p>{profile.email}</p>
        </div>
        <div className="grid-item">
          <label>Mobile Number</label>
          <p>{profile.mobileNo}</p>
        </div>
        <div className="grid-item">
          <label>Joined On</label>
          <p>{profile.createdAt}</p>
        </div>
      </section>
    </div>
  );
}

export default Profile;