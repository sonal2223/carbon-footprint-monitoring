import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dismissAlert, getAlerts, getCurrentGoal, getRecommendations, markAlertRead } from "../../services/api";
import { getCategoryImage } from "../../utils/categoryImages";
import "./sustainability-insights.css";

const recommendationImage = (category = "") => getCategoryImage(category);

function SustainabilityInsights() {
  const [data, setData] = useState({ topEmissions: [], recommendations: [], limitAlerts: [] });
  const [alerts, setAlerts] = useState([]);
  const [goal, setGoal] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [recommendations, alertData, currentGoal] = await Promise.all([
        getRecommendations(),
        getAlerts(),
        getCurrentGoal().catch(() => null),
      ]);
      setData(recommendations || {});
      setAlerts(alertData || []);
      setGoal(currentGoal || null);
      setError("");
    } catch (e) {
      setError(e.message || "Could not load your sustainability insights.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const read = async (id) => {
    try { await markAlertRead(id); setAlerts((items) => items.map((item) => item.id === id ? { ...item, status: "READ" } : item)); }
    catch (e) { setError(e.message || "Could not update alert."); }
  };

  const dismiss = async (id) => {
    try { await dismissAlert(id); setAlerts((items) => items.map((item) => item.id === id ? { ...item, status: "DISMISSED" } : item)); }
    catch (e) { setError(e.message || "Could not dismiss alert."); }
  };

  const progress = Math.min(100, Math.max(0, Number(goal?.progressPercent || 0)));
  const unread = alerts.filter((item) => item.status === "UNREAD").length;

  return (
    <section className="m3-dashboard">
      <header className="ct-insights-header">
        <div>
          <span className="m3-kicker">PERSONAL SUSTAINABILITY INSIGHTS</span>
          <h1>Make your next lower-carbon choice easier.</h1>
          <p>CarbonTrack turns your activity data into recommendations, alerts and goals so you can focus on the changes that matter most.</p>
        </div>
        <div className="ct-insights-header-actions">
          <div className="ct-insights-mini-stat"><strong>{data.topEmissions?.length || 0}</strong><span>Top sources</span></div>
          <div className="ct-insights-mini-stat"><strong>{unread}</strong><span>Unread alerts</span></div>
          <Link to="/user/log-activity" className="m3-hero-btn">Log an activity <span aria-hidden="true">→</span></Link>
        </div>
      </header>

      {error && <div className="m3-error">{error}</div>}
      {loading && <div className="m3-loading-strip">Refreshing your recommendations…</div>}

      <div className="m3-grid m3-grid-2">
        <div className="m3-card m3-top-sources-card"><div className="m3-card-head"><div><span className="m3-kicker">TOP 5 SOURCES</span><h3>Highest-emission activities</h3></div><span className="m3-pill">This month</span></div>{!data.topEmissions?.length ? <div className="m3-empty">No activity has been logged this month yet.</div> : <div className="m3-ranked">{data.topEmissions.slice(0, 5).map((item, index) => <div className="m3-rank" key={item.activityTypeId}><span>{String(index + 1).padStart(2, "0")}</span><div><b>{item.activityName}</b><small>{item.categoryName || "Other"}</small></div><strong>{Number(item.emission || 0).toFixed(2)} <small>kg</small></strong></div>)}</div>}</div>

        <div className="m3-card"><div className="m3-card-head"><div><span className="m3-kicker">MONTHLY TARGET</span><h3>Goal progress</h3></div><Link to="/user/goals" className="m3-text-link">Manage →</Link></div>{!goal ? <div className="m3-empty"><span className="m3-empty-icon">🎯</span><b>No goal is set for this month.</b><small>Create a target and CarbonTrack will track progress automatically.</small><Link to="/user/goals">Set a monthly target →</Link></div> : <><div className="m3-goal-banner"><div><small>Current emission</small><strong>{Number(goal.currentEmission || 0).toFixed(1)} kg</strong></div><div><small>Target</small><strong>{Number(goal.targetEmission || 0).toFixed(1)} kg</strong></div><span>{goal.status}</span></div><div className="m3-progress"><span style={{ width: `${progress}%` }} /></div><div className="m3-goal-foot"><span>{progress.toFixed(0)}% of target used</span><b>{Number(goal.remainingEmission || 0).toFixed(1)} kg remaining</b></div></>}</div>
      </div>

      <div className="m3-grid m3-grid-2">
        <div className="m3-card"><div className="m3-card-head"><div><span className="m3-kicker">ALERT CENTRE</span><h3>Things that need attention</h3></div><span className="m3-pill danger-pill">{unread} unread</span></div>{!alerts.length ? <div className="m3-empty"><span className="m3-empty-icon">✓</span><b>You’re all caught up.</b><small>No current emission or goal alerts need your attention.</small></div> : <div className="m3-alert-list">{alerts.slice(0, 5).map((alert) => <div className={`m3-alert ${alert.status.toLowerCase()}`} key={alert.id}><span className="m3-alert-icon">!</span><div className="m3-alert-copy"><b>{alert.title}</b><p>{alert.message}</p><small>{new Date(alert.createdAt).toLocaleDateString()}</small></div><div className="m3-alert-actions">{alert.status === "UNREAD" && <button onClick={() => read(alert.id)}>Read</button>}{alert.status !== "DISMISSED" && <button onClick={() => dismiss(alert.id)}>Dismiss</button>}</div></div>)}</div>}</div>

        <div className="m3-card"><div className="m3-card-head"><div><span className="m3-kicker">SMART RECOMMENDATIONS</span><h3>Practical next steps</h3></div></div>{!data.recommendations?.length ? <div className="m3-empty"><span className="m3-empty-icon">🌱</span><b>Log activities to unlock recommendations.</b><small>Your highest-emission categories will guide the suggestions shown here.</small></div> : <div className="m3-recommendations">{data.recommendations.slice(0, 5).map((recommendation, index) => <div key={`${recommendation.categoryName}-${index}`} className="m3-recommendation"><img src={recommendationImage(recommendation.categoryName || "")} alt={`${recommendation.categoryName || "Sustainability"} recommendation`} /><div><span>{recommendation.categoryName || "CarbonTrack"}</span><b>{recommendation.title}</b><small>{recommendation.message}</small></div></div>)}</div>}</div>
      </div>
    </section>
  );
}

export default SustainabilityInsights;
