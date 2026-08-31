import { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { getDashboardStats, getUsers } from "../../services/api";
import "./admin.css";
import PageHero from "../../components/PageHero";

const STATUS_COLORS = ["#f59e0b", "#16a34a", "#e11d48"];
const GENDER_COLORS = ["#2563eb", "#ec4899"];

const DashboardIcon = ({ type }) => {
  const paths = {
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6" /><circle cx="17" cy="8.5" r="2.4" /></>,
    active: <><path d="M4 12h4l2-7 4 14 2-7h4" /><circle cx="18" cy="6" r="2" /></>,
    pending: <><circle cx="12" cy="12" r="8" /><path d="M12 7v5l3 2" /></>,
    approved: <><circle cx="12" cy="12" r="8" /><path d="m8 12 2.5 2.5L16 9" /></>,
    male: <><circle cx="10" cy="14" r="4" /><path d="M13 11 19 5m0 0h-5m5 0v5" /></>,
    female: <><circle cx="12" cy="9" r="4" /><path d="M12 13v7m-3 0h6" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[type]}</svg>;
};

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [statsData, pendingUsers] = await Promise.all([
          getDashboardStats(),
          getUsers("PENDING"),
        ]);
        setStats(statsData);
        setRecent((pendingUsers || []).slice(0, 5));
      } catch (err) {
        setError(err.message || "Could not load dashboard.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p className="admin-loading">Loading dashboard…</p>;
  if (error) return <div className="admin-alert admin-alert-error">{error}</div>;

  const statusData = [
    { name: "Pending", value: Number(stats.totalPendingUsers || 0) },
    { name: "Approved", value: Number(stats.totalApprovedUsers || 0) },
    { name: "Rejected", value: Number(stats.totalRejectedUsers || 0) },
  ];

  const genderData = [
    { name: "Male", value: Number(stats.maleUsersCount || 0) },
    { name: "Female", value: Number(stats.femaleUsersCount || 0) },
  ];

  const cards = [
    ["Total registered", stats.totalRegisteredUsers, "users", "users", "purple"],
    ["Active users", stats.totalActiveUsers, "users", "active", "green"],
    ["Pending approval", stats.totalPendingUsers, "users", "pending", "amber"],
    ["Approved", stats.totalApprovedUsers, "users", "approved", "blue"],
    ["Male users", stats.maleUsersCount, "users", "male", "indigo"],
    ["Female users", stats.femaleUsersCount, "users", "female", "pink"],
  ];

  return (
    <div className="dashboard-page">
      <PageHero
        eyebrow="OVERVIEW · CARBONTRACK"
        title="Admin dashboard"
        description="Monitor registrations, account health and platform activity from one place."
        icon="grid"
        badge="OVERVIEW"
      />

      <div className="admin-stat-grid dashboard-stat-grid">
        {cards.map(([label, value, suffix, icon, tone]) => (
          <div className={`admin-stat-card dashboard-stat-card ${tone}`} key={label}>
            <div className="dashboard-stat-top">
              <span className="admin-stat-label">{label}</span>
              <span className="dashboard-stat-icon"><DashboardIcon type={icon} /></span>
            </div>
            <div className="admin-stat-value">{value ?? 0}<small>{suffix}</small></div>
            <div className="dashboard-stat-line"><span style={{ width: `${Math.max(18, Math.min(100, Number(value || 0) * 10))}%` }} /></div>
          </div>
        ))}
      </div>

      <div className="admin-chart-grid dashboard-chart-grid">
        <div className="admin-panel dashboard-chart-panel">
          <div className="dashboard-chart-heading">
            <div><span className="dashboard-section-kicker">REGISTRATION HEALTH</span><h3>Users by status</h3></div>
            <span className="dashboard-chart-pill">Live data</span>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={statusData} margin={{ top: 12, right: 8, left: -12, bottom: 4 }}>
              <CartesianGrid stroke="#edf3ef" vertical={false} strokeDasharray="4 4" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} stroke="#71867b" fontSize={12} />
              <YAxis axisLine={false} tickLine={false} stroke="#71867b" fontSize={12} allowDecimals={false} />
              <Tooltip cursor={{ fill: "#f4f8f5" }} contentStyle={{ borderRadius: 12, border: "1px solid #e3ece6", boxShadow: "0 10px 30px rgba(15, 58, 36, .10)" }} />
              <Bar dataKey="value" radius={[10, 10, 3, 3]} maxBarSize={64}>
                {statusData.map((entry, index) => <Cell key={entry.name} fill={STATUS_COLORS[index]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="dashboard-legend">
            {statusData.map((item, i) => <span key={item.name}><i style={{ background: STATUS_COLORS[i] }} />{item.name} <b>{item.value}</b></span>)}
          </div>
        </div>

        <div className="admin-panel dashboard-chart-panel gender-panel">
          <div className="dashboard-chart-heading">
            <div><span className="dashboard-section-kicker">USER DEMOGRAPHICS</span><h3>Gender split</h3></div>
            <span className="dashboard-chart-pill purple-pill">Profile mix</span>
          </div>
          <div className="gender-chart-wrap">
            <ResponsiveContainer width="100%" height={245}>
              <PieChart>
                <Pie data={genderData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={92} paddingAngle={5} stroke="none">
                  {genderData.map((entry, index) => <Cell key={entry.name} fill={GENDER_COLORS[index % GENDER_COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #e3ece6", boxShadow: "0 10px 30px rgba(15, 58, 36, .10)" }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="gender-center"><strong>{Number(stats.totalRegisteredUsers || 0)}</strong><span>Total users</span></div>
          </div>
          <div className="gender-legend">
            {genderData.map((item, i) => <div key={item.name}><span><i style={{ background: GENDER_COLORS[i] }} />{item.name}</span><strong>{item.value}</strong></div>)}
          </div>
        </div>
      </div>

      <div className="admin-panel dashboard-recent-panel">
        <div className="dashboard-chart-heading">
          <div><span className="dashboard-section-kicker">ACTION QUEUE</span><h3>Recent registration requests</h3></div>
          <span className="dashboard-count-badge">{recent.length} pending</span>
        </div>
        {recent.length === 0 && <p className="admin-empty">No pending requests right now.</p>}
        {recent.length > 0 && (
          <div className="admin-table-wrapper">
            <table className="admin-table dashboard-recent-table">
              <thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Status</th></tr></thead>
              <tbody>{recent.map((u) => (
                <tr key={u.id}>
                  <td><div className="dashboard-user-cell"><span>{(u.firstName || "U").slice(0, 1).toUpperCase()}</span><b>{u.firstName} {u.lastName}</b></div></td>
                  <td>{u.email}</td><td>{u.mobileNumber || "—"}</td>
                  <td><span className="admin-badge pending">Pending</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
