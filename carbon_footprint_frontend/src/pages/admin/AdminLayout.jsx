import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "./admin.css";
import Chatbot from "../../components/Chatbot";
import ConfirmDialog from "../../components/ConfirmDialog";

const MENU = [
  { to: "/admin/dashboard", label: "Dashboard", icon: "grid", group: "Overview" },
  { to: "/admin/users", label: "User Management", icon: "users", group: "Management" },
  { to: "/admin/categories", label: "Activity Categories", icon: "folder", group: "Master Data" },
  { to: "/admin/activity-types", label: "Activity Types", icon: "activity", group: "Master Data" },
  { to: "/admin/emission-factors", label: "Emission Factors", icon: "leaf", group: "Master Data" },
  { to: "/admin/emission-limits", label: "Emission Limits", icon: "target", group: "Master Data" },
  { to: "/admin/articles", label: "Articles", icon: "article", group: "Management" },
  { to: "/admin/profile", label: "Profile", icon: "user", group: "Account" },
  { to: "/admin/settings", label: "Settings", icon: "settings", group: "Account" },
];

const ICONS = {
  grid: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1.5" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1.5" />
      <rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" />
      <circle cx="17" cy="8.5" r="2.4" />
      <path d="M15.5 14.2c2.6.3 4.5 2.5 4.5 5.3" />
    </svg>
  ),
  folder: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3.5 6.5a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5v-10Z" />
    </svg>
  ),
  activity: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 12h4l2.5-7 5 14L17 12h4" strokeLinejoin="round" />
    </svg>
  ),
  leaf: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M20 4c0 9-6 15-15 15C5 10 11 4 20 4Z" />
      <path d="M5 19 14 10" />
    </svg>
  ),
  user: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c0-4.1 3.4-7.5 7.5-7.5s7.5 3.4 7.5 7.5" />
    </svg>
  ),
  target: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>
  ),
  article: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 3.5h10l4 4v13H5z"/><path d="M15 3.5v5h4M8 13h8M8 17h6"/></svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6" />
    </svg>
  ),
};

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    navigate("/");
  };

  const initials = (user?.username || "A").slice(0, 1).toUpperCase();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 4c0 9-6 15-15 15C5 10 11 4 20 4Z"/><path d="M5 19 14 10"/></svg></span>
          <div>
            <div className="admin-brand-name">CarbonTrack</div>
            <div className="admin-brand-sub">Admin Console</div>
          </div>
        </div>

        <nav className="admin-menu">
          {["Overview", "Management", "Master Data", "Account"].map((group) => {
            const items = MENU.filter((item) => item.group === group);
            return (
              <div className="admin-menu-group" key={group}>
                <span className="admin-menu-label">{group}</span>
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/admin/dashboard"}
                    className={({ isActive }) =>
                      "admin-menu-item" + (isActive ? " active" : "")
                    }
                  >
                    <span className="admin-menu-icon">{ICONS[item.icon]}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="admin-sidebar-footer">
          <div className="admin-profile">
            <span className="admin-profile-avatar">{initials}</span>
            <div>
              <span className="admin-profile-name">{user?.username || "Admin"}</span>
              <span className="admin-profile-role">Administrator</span>
            </div>
          </div>
          <button className="admin-logout-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="admin-content">
        <Outlet />
        <Chatbot />
      </main>
      <ConfirmDialog
        open={showLogoutConfirm}
        title="Are you sure you want to log out?"
        message="You will be signed out of CarbonTrack and returned to the login page."
        confirmLabel="Yes, log out"
        cancelLabel="Cancel"
        danger
        onConfirm={confirmLogout}
        onCancel={() => setShowLogoutConfirm(false)}
      />
    </div>
  );
}

export default AdminLayout;
