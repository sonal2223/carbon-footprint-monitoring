import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import { getAlerts, markAlertRead, markAllAlertsRead, dismissAlert } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./user.css";
import Chatbot from "../../components/Chatbot";
import ConfirmDialog from "../../components/ConfirmDialog";

const MENU = [
  { to: "/user/dashboard", label: "Dashboard", icon: "grid", group: "Overview" },
  { to: "/user/log-activity", label: "Log Activity", icon: "activity", group: "My Footprint" },
  { to: "/user/history", label: "Activity History", icon: "history", group: "My Footprint" },
  { to: "/user/goals", label: "Goals & Targets", icon: "target", group: "My Footprint" },
  { to: "/user/insights", label: "Sustainability Insights", icon: "insights", group: "Insights" },
  { to: "/user/articles", label: "Articles", icon: "article", group: "Resources" },
  { to: "/user/profile", label: "Profile", icon: "user", group: "Account" },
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
  activity: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 12h4l2.5-7 5 14L17 12h4" strokeLinejoin="round" />
    </svg>
  ),
  history: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
      <path d="M12 7v5l3 2" />
    </svg>
  ),
  target: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/></svg>
  ),
  insights: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 4c0 9-6 15-15 15C5 10 11 4 20 4Z" />
      <path d="M5 19 14 10" />
      <path d="M15.5 5.5 18 3" />
    </svg>
  ),
  article: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M5 3.5h10l4 4v13H5z"/><path d="M15 3.5v5h4M8 13h8M8 17h6"/></svg>
  ),
  user: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c0-4.1 3.4-7.5 7.5-7.5s7.5 3.4 7.5 7.5" />
    </svg>
  ),
};


const NotificationIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M10 21h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

const CheckIcon = ({ size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4L19 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

const CloseSmallIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
);

const alertIcon = (type) => {
  if (type === "GOAL_ACHIEVED") return "✓";
  if (type === "GOAL_AT_RISK") return "!";
  if (type === "MONTHLY_LIMIT_EXCEEDED") return "↑";
  return "•";
};

const alertTone = (type) => {
  if (type === "GOAL_ACHIEVED") return "success";
  if (type === "GOAL_AT_RISK") return "warning";
  if (type === "MONTHLY_LIMIT_EXCEEDED" || type === "HIGH_EMISSION") return "danger";
  return "info";
};

const relativeTime = (value) => {
  if (!value) return "Recently";
  const diff = Date.now() - new Date(value).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

function NotificationCenter() {
  const [alerts, setAlerts] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const ref = useRef(null);

  const loadAlerts = async () => {
    try {
      setLoading(true);
      const data = await getAlerts();
      setAlerts(Array.isArray(data) ? data : []);
      setActionError("");
    } catch (error) {
      setActionError(error.message || "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const loadInitialAlerts = async () => {
      try {
        setLoading(true);
        const data = await getAlerts();
        if (!cancelled) setAlerts(Array.isArray(data) ? data : []);
      } catch (error) {
        if (!cancelled) setActionError(error.message || "Could not load notifications.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadInitialAlerts();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const handleOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const visibleAlerts = useMemo(() => alerts.filter((alert) => alert.status !== "DISMISSED"), [alerts]);
  const unreadCount = useMemo(() => visibleAlerts.filter((alert) => alert.status === "UNREAD").length, [visibleAlerts]);

  const handleRead = async (id) => {
    try {
      await markAlertRead(id);
      setAlerts((prev) => prev.map((alert) => alert.id === id ? { ...alert, status: "READ" } : alert));
    } catch (error) { setActionError(error.message || "Could not update notification."); }
  };

  const handleReadAll = async () => {
    try {
      await markAllAlertsRead();
      setAlerts((prev) => prev.map((alert) => alert.status === "UNREAD" ? { ...alert, status: "READ" } : alert));
    } catch (error) { setActionError(error.message || "Could not update notifications."); }
  };

  const handleDismiss = async (id) => {
    try {
      await dismissAlert(id);
      setAlerts((prev) => prev.map((alert) => alert.id === id ? { ...alert, status: "DISMISSED" } : alert));
    } catch (error) { setActionError(error.message || "Could not dismiss notification."); }
  };

  return (
    <div className="ct-notification-center" ref={ref}>
      <button type="button" className={`ct-notification-trigger ${open ? "active" : ""}`} onClick={() => { setOpen((value) => !value); if (!open) loadAlerts(); }} aria-label="Open notifications" aria-expanded={open}>
        <NotificationIcon />
        {unreadCount > 0 && <span className="ct-notification-badge">{unreadCount > 99 ? "99+" : unreadCount}</span>}
      </button>

      {open && (
        <section className="ct-notification-panel" aria-label="Notifications">
          <header className="ct-notification-header">
            <div><span className="ct-notification-eyebrow">UPDATES</span><h3>Notifications</h3><p>{unreadCount ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}` : "You're all caught up"}</p></div>
            <div className="ct-notification-header-actions">
              {unreadCount > 0 && <button type="button" onClick={handleReadAll} title="Mark all as read"><CheckIcon /> <span>Mark all read</span></button>}
              <button type="button" className="ct-notification-refresh" onClick={loadAlerts} disabled={loading} aria-label="Refresh notifications">↻</button>
            </div>
          </header>

          {actionError && <div className="ct-notification-error">{actionError}</div>}

          <div className="ct-notification-list">
            {loading && !visibleAlerts.length ? <div className="ct-notification-empty"><span className="ct-notification-spinner" /> Loading updates…</div> : null}
            {!loading && !visibleAlerts.length && <div className="ct-notification-empty"><span className="ct-notification-empty-icon"><NotificationIcon size={18} /></span><strong>No notifications yet</strong><span>Important account and sustainability updates will appear here.</span></div>}
            {visibleAlerts.map((alert) => (
              <article key={alert.id} className={`ct-notification-item ${alert.status === "UNREAD" ? "unread" : ""}`}>
                <span className={`ct-notification-type ${alertTone(alert.type)}`}>{alertIcon(alert.type)}</span>
                <div className="ct-notification-copy">
                  <div className="ct-notification-item-top"><strong>{alert.title}</strong><time>{relativeTime(alert.createdAt)}</time></div>
                  <p>{alert.message}</p>
                  <div className="ct-notification-item-actions">
                    {alert.status === "UNREAD" && <button type="button" onClick={() => handleRead(alert.id)}><CheckIcon size={13} /> Mark read</button>}
                    <button type="button" onClick={() => handleDismiss(alert.id)}><CloseSmallIcon size={12} /> Dismiss</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <footer className="ct-notification-footer">Showing all active notifications</footer>
        </section>
      )}
    </div>
  );
}

function UserLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="user-shell">
      <aside className="user-sidebar">
        <div className="user-brand">
          <span className="user-brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 4c0 9-6 15-15 15C5 10 11 4 20 4Z"/><path d="M5 19 14 10"/></svg></span>
          <div>
            <div className="user-brand-name">CarbonTrack</div>
            <div className="user-brand-sub">Member Workspace</div>
          </div>
        </div>

        <nav className="user-menu">
          {["Overview", "My Footprint", "Insights", "Resources", "Account"].map((group) => {
            const items = MENU.filter((item) => item.group === group);
            return (
              <div className="user-menu-group" key={group}>
                <span className="user-menu-label">{group}</span>
                {items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/user/dashboard"}
                    className={({ isActive }) => "user-menu-item" + (isActive ? " active" : "")}
                  >
                    <span className="user-menu-icon">{ICONS[item.icon]}</span>
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            );
          })}
        </nav>

        <div className="user-sidebar-footer">
          <div className="user-profile-box">
            <span className="user-profile-avatar">
              {(user?.name || user?.username || "U").slice(0, 1).toUpperCase()}
            </span>
            <div>
              <span className="user-profile-name">{user?.name || user?.username || "User"}</span>
              <span className="user-profile-role">Member</span>
            </div>
          </div>
          <button className="user-logout-btn" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </aside>

      <main className="user-content">
        {location.pathname === "/user/dashboard" && (
          <div className="ct-dashboard-notification">
            <NotificationCenter />
          </div>
        )}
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

export default UserLayout;
