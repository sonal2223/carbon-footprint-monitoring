import { useAuth } from "../../context/AuthContext";
import "./user.css";

function UserProfile() {
  const { user } = useAuth();
  const displayName = user?.name || user?.username || "User";
  const initials = displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="profile-page user-profile-page">
      <span className="user-eyebrow">Account center</span>
      <h1 className="user-page-title">My profile</h1>
      <p className="user-profile-subtitle">Manage your CarbonTrack identity and view your account status.</p>

      <section className="user-profile-hero">
        <div className="user-profile-avatar-ring"><div className="user-profile-avatar-large">{initials}</div></div>
        <div className="user-profile-hero-copy">
          <span className="user-profile-role-chip"><span /> CarbonTrack member</span>
          <h2>{displayName}</h2>
          <p>{user?.email || "No email available"}</p>
          <div className="user-profile-meta"><span>● Active</span><span>● Personal account</span></div>
        </div>
        <div className="user-profile-leaf">🌿</div>
      </section>

      <div className="user-profile-grid">
        <section className="user-panel user-profile-details">
          <div className="user-profile-card-heading"><div><span className="user-profile-kicker">ACCOUNT DETAILS</span><h3>Personal information</h3></div><span className="user-profile-secure">Verified</span></div>
          <div className="user-profile-detail-grid">
            <div><span>Name</span><strong>{displayName}</strong></div>
            <div><span>Username</span><strong>{user?.username || "—"}</strong></div>
            <div><span>Email address</span><strong>{user?.email || "—"}</strong></div>
            <div><span>Role</span><strong>Member</strong></div>
          </div>
        </section>

        <section className="user-panel user-account-status-card">
          <div className="user-status-icon">✓</div>
          <span className="user-profile-kicker">ACCOUNT STATUS</span>
          <h3>You're all set</h3>
          <p>Your account is approved and ready to record activities and track your carbon footprint.</p>
          <div className="user-status-line"><span>Status</span><b>Approved</b></div>
          <div className="user-status-line"><span>Access</span><b>Standard member</b></div>
        </section>
      </div>

      <section className="user-panel user-data-banner">
        <span className="user-data-icon">♧</span>
        <div><strong>Your data, your footprint</strong><p>Every activity you log is used to calculate your personal carbon footprint and power your dashboard insights.</p></div>
      </section>
    </div>
  );
}

export default UserProfile;
