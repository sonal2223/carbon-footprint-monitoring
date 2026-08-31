import { useAuth } from "../../context/AuthContext";
import "./admin.css";

function AdminProfile() {
  const { user } = useAuth();
  const displayName = user?.name || user?.username || "Administrator";
  const initials = displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="profile-page admin-profile-page">
      <span className="admin-eyebrow">Account center</span>
      <h1 className="admin-page-title">Administrator profile</h1>
      <p className="admin-page-subtitle">Your CarbonTrack administration account and access overview.</p>

      <section className="profile-hero-card admin-profile-hero">
        <div className="profile-avatar-ring"><div className="profile-avatar">{initials}</div></div>
        <div className="profile-hero-copy">
          <span className="profile-role-chip"><span /> Administrator</span>
          <h2>{displayName}</h2>
          <p>{user?.email || "No email available"}</p>
          <div className="profile-meta-row"><span>● Active account</span><span>● Admin access</span></div>
        </div>
        <div className="profile-hero-mark">CT<span>ADMIN</span></div>
      </section>

      <div className="profile-grid">
        <section className="admin-panel profile-details-card">
          <div className="profile-card-heading"><div><span className="dashboard-section-kicker">ACCOUNT DETAILS</span><h3>Profile information</h3></div><span className="profile-secure-badge">Secure</span></div>
          <div className="profile-detail-grid">
            <div className="profile-detail"><span>Username</span><strong>{user?.username || user?.name || "—"}</strong></div>
            <div className="profile-detail"><span>Email address</span><strong>{user?.email || "—"}</strong></div>
            <div className="profile-detail"><span>Role</span><strong>Administrator</strong></div>
            <div className="profile-detail"><span>Account status</span><strong className="profile-success">Active</strong></div>
          </div>
        </section>

        <section className="admin-panel profile-security-card">
          <div className="profile-security-icon">✓</div>
          <span className="dashboard-section-kicker">SECURITY</span>
          <h3>Protected account</h3>
          <p>Administrator accounts are provisioned by the backend and self-registration is disabled.</p>
          <div className="profile-security-row"><span>Authentication</span><b>Protected</b></div>
          <div className="profile-security-row"><span>Access level</span><b>Administrator</b></div>
        </section>
      </div>

      <section className="admin-panel profile-info-banner">
        <span className="profile-info-icon">i</span>
        <div><strong>About this account</strong><p>Admin accounts are provisioned directly in the database. If these details need to change, contact the system administrator rather than editing the account from the dashboard.</p></div>
      </section>
    </div>
  );
}

export default AdminProfile;
