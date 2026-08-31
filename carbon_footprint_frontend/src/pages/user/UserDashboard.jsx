import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";
import { getMyEmissionSummary, getMyActivities } from "../../services/api";
import "./user.css";
import { formatDisplayDate } from "../../utils/date";
import PageHero from "../../components/PageHero";

const CATEGORY_COLORS = {
  electricity: "#0f7a44",
  food: "#d97706",
  shopping: "#7c3aed",
  transport: "#2563eb",
  "home & household": "#64748b",
  household: "#64748b",
  waste: "#059669",
  "waste management": "#059669",
};

const FALLBACK_COLORS = [
  "#0f7a44",
  "#2563eb",
  "#d97706",
  "#7c3aed",
  "#64748b",
  "#059669",
];

const getCategoryColor = (name, index = 0) =>
  CATEGORY_COLORS[String(name || "").trim().toLowerCase()] ||
  FALLBACK_COLORS[index % FALLBACK_COLORS.length];

const formatEmission = (value) => `${Number(value || 0).toFixed(2)} kg CO₂e`;

function UserDashboard() {
  const [summary, setSummary] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [summaryData, activityData] = await Promise.all([
          getMyEmissionSummary(),
          getMyActivities(),
        ]);

        const allActivities = activityData || [];

        setSummary(summaryData);

        setRecent(
          allActivities
            .slice()
            .sort((a, b) =>
              String(b.activityDate || "").localeCompare(
                String(a.activityDate || "")
              )
            )
            .slice(0, 5)
        );
      } catch (err) {
        setError(err.message || "Could not load your dashboard.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  const byCategory = useMemo(() => {
    const source = summary?.byCategory || [];

    return source
      .slice()
      .sort(
        (a, b) =>
          Number(b.totalEmission || 0) -
          Number(a.totalEmission || 0)
      );
  }, [summary]);

  if (loading) {
    return <p className="user-loading">Loading your dashboard…</p>;
  }

  if (error) {
    return (
      <div className="user-alert user-alert-error">
        {error}
      </div>
    );
  }

  const totalFootprint = Number(summary?.totalEmission ?? 0);

  return (
    <div>
      <PageHero
        eyebrow="PERSONAL SUSTAINABILITY INSIGHTS"
        title="Your carbon footprint"
        description="Turn your activity data into clear emissions insights, goals and practical next steps."
        icon="grid"
        badge="INSIGHTS"
      />

      {/* Statistics Cards */}
      <div className="user-stat-grid">

        {/* Total Emissions */}
        <div className="user-stat-card user-stat-purple">
          <div className="user-stat-top">
            <span className="user-stat-label">
              Total emissions
            </span>

            <span className="user-stat-icon">
              ◉
            </span>
          </div>

          <span className="user-stat-value">
            {totalFootprint.toFixed(2)}

            <span className="user-stat-unit">
              kg CO₂e
            </span>
          </span>

          <div className="user-stat-line">
            <span />
          </div>
        </div>

        {/* This Month */}
        <div className="user-stat-card user-stat-green">
          <div className="user-stat-top">
            <span className="user-stat-label">
              This month
            </span>

            <span className="user-stat-icon">
              ↗
            </span>
          </div>

          <span className="user-stat-value">
            {Number(summary?.monthEmission ?? 0).toFixed(2)}

            <span className="user-stat-unit">
              kg CO₂e
            </span>
          </span>

          <div className="user-stat-line">
            <span />
          </div>
        </div>

        {/* Activities Logged */}
        <div className="user-stat-card user-stat-amber">
          <div className="user-stat-top">
            <span className="user-stat-label">
              Activities logged
            </span>

            <span className="user-stat-icon">
              ⌁
            </span>
          </div>

          <span className="user-stat-value">
            {summary?.totalActivities ?? 0}

            <span className="user-stat-unit">
              activities
            </span>
          </span>

          <div className="user-stat-line">
            <span />
          </div>
        </div>

        {/* Top Category */}
        <div className="user-stat-card user-stat-blue">
          <div className="user-stat-top">
            <span className="user-stat-label">
              Top category
            </span>

            <span className="user-stat-icon">
              ★
            </span>
          </div>

          <span className="user-stat-value user-stat-category-value">
            {byCategory[0]?.categoryName || "—"}
          </span>

          <div className="user-stat-line">
            <span />
          </div>
        </div>

      </div>

      {/* Charts */}
      <div className="user-chart-grid">

        {/* Bar Chart */}
        <div className="user-panel user-dashboard-panel">

          <div className="user-panel-heading-row">
            <div>
              <span className="user-panel-kicker">
                Category breakdown
              </span>

              <h3>
                Emissions by category
              </h3>
            </div>
          </div>

          {byCategory.length === 0 ? (
            <p className="user-empty">
              Log an activity to see your breakdown here.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={290}>
              <BarChart
                data={byCategory}
                margin={{
                  top: 28,
                  right: 8,
                  left: 0,
                  bottom: 4,
                }}
              >
                <CartesianGrid
                  stroke="#e7efe9"
                  vertical={false}
                  strokeDasharray="3 5"
                />

                <XAxis
                  dataKey="categoryName"
                  axisLine={false}
                  tickLine={false}
                  stroke="#71867b"
                  fontSize={11}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  stroke="#71867b"
                  fontSize={11}
                  allowDecimals={false}
                />

                <Tooltip
                  formatter={(value, name) => [
                    formatEmission(value),
                    name === "totalEmission" ? "Carbon footprint" : name,
                  ]}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #dfe9e3",
                    boxShadow: "0 14px 34px rgba(8,42,27,.12)",
                    fontSize: 12,
                  }}
                  labelStyle={{ color: "#0b3a24", fontWeight: 800, marginBottom: 4 }}
                />

                <Bar
                  dataKey="totalEmission"
                  radius={[9, 9, 3, 3]}
                  maxBarSize={58}
                  animationDuration={700}
                  label={{
                    position: "top",
                    fill: "#294b39",
                    fontSize: 10,
                    fontWeight: 700,
                    formatter: (value) => `${Number(value).toFixed(1)} kg`,
                  }}
                >
                  {byCategory.map((entry, index) => (
                    <Cell
                      key={entry.categoryName}
                      fill={getCategoryColor(
                        entry.categoryName,
                        index
                      )}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Donut Chart */}
        <div className="user-panel user-dashboard-panel">

          <div className="user-panel-heading-row">
            <div>
              <span className="user-panel-kicker">
                Contribution
              </span>

              <h3>
                Share of footprint
              </h3>
            </div>
          </div>

          {byCategory.length === 0 ? (
            <p className="user-empty">
              No data yet.
            </p>
          ) : (
            <div className="user-donut-layout">

              {/* Donut */}
              <div className="user-donut-wrap">

                <ResponsiveContainer
                  width="100%"
                  height={250}
                >
                  <PieChart>

                    <Pie
                      data={byCategory}
                      dataKey="totalEmission"
                      nameKey="categoryName"
                      innerRadius="58%"
                      outerRadius="80%"
                      paddingAngle={3}
                      cornerRadius={5}
                      startAngle={90}
                      endAngle={-270}
                      stroke="#ffffff"
                      strokeWidth={3}
                      isAnimationActive
                      animationDuration={800}
                    >
                      {byCategory.map((entry, index) => (
                        <Cell
                          key={entry.categoryName}
                          fill={getCategoryColor(
                            entry.categoryName,
                            index
                          )}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value, name) => {
                        const percentage = totalFootprint > 0
                          ? ((Number(value || 0) / totalFootprint) * 100).toFixed(1)
                          : "0.0";
                        return [`${formatEmission(value)} · ${percentage}%`, name];
                      }}
                      contentStyle={{
                        borderRadius: 12,
                        border: "1px solid #dfe9e3",
                        boxShadow: "0 14px 34px rgba(8,42,27,.12)",
                        fontSize: 12,
                      }}
                      labelStyle={{ color: "#0b3a24", fontWeight: 800, marginBottom: 4 }}
                    />

                  </PieChart>
                </ResponsiveContainer>

                {/* Center of Donut */}
                <div className="user-donut-center">
                  <strong>
                    {totalFootprint.toFixed(2)}
                  </strong>

                  <span>
                    kg CO₂e total
                  </span>
                </div>

              </div>

              {/* Donut Legend */}
              <div className="user-donut-legend">

                {byCategory.map((entry, index) => {
                  const value = Number(
                    entry.totalEmission || 0
                  );

                  const percentage =
                    totalFootprint > 0
                      ? (value / totalFootprint) * 100
                      : 0;

                  return (
                    <div
                      className="user-donut-legend-item"
                      key={entry.categoryName}
                    >
                      <span className="user-legend-name">
                        <i
                          style={{
                            background: getCategoryColor(
                              entry.categoryName,
                              index
                            ),
                          }}
                        />
                        <span>
                          <b>{entry.categoryName}</b>
                          <small>{formatEmission(value)}</small>
                        </span>
                      </span>

                      <strong>
                        {percentage.toFixed(1)}%
                      </strong>
                    </div>
                  );
                })}

              </div>
            </div>
          )}
        </div>

      </div>

      {/* Recent Activity */}
      <div className="user-panel user-recent-panel">

        <div className="user-section-heading">

          <div>
            <span className="user-panel-kicker">
              Latest records
            </span>

            <h2>
              Recent activity
            </h2>
          </div>

          <Link
            className="user-view-all"
            to="/user/history"
          >
            View all →
          </Link>

        </div>

        {/* No Activity */}
        {recent.length === 0 && (
          <p className="user-empty">
            You haven't logged anything yet.{" "}
            <Link to="/user/log-activity">
              Log your first activity
            </Link>
          </p>
        )}

        {/* Activity Table */}
        {recent.length > 0 && (
          <div className="user-table-wrap">

            <table className="user-table">

              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Activity</th>
                  <th>Quantity</th>
                  <th>Emission</th>
                </tr>
              </thead>

              <tbody>

                {recent.map((a) => {
                  const id =
                    a.activityLogId ?? a.id;

                  return (
                    <tr key={id}>

                      <td>
                        <span className="user-date-value">
                          {formatDisplayDate(
                            a.activityDate
                          )}
                        </span>
                      </td>

                      <td>
                        <span className="user-category-dot">

                          <i
                            style={{
                              background:
                                getCategoryColor(
                                  a.categoryName
                                ),
                            }}
                          />

                          {a.categoryName}

                        </span>
                      </td>

                      <td>
                        {a.activityName}
                      </td>

                      <td>
                        {a.quantity} {a.unit}
                      </td>

                      <td>
                        <span className="user-badge">
                          {Number(
                            a.totalEmission
                          ).toFixed(2)}{" "}
                          kg
                        </span>
                      </td>

                    </tr>
                  );
                })}

              </tbody>

            </table>

          </div>
        )}

      </div>

    </div>
  );
}

export default UserDashboard;