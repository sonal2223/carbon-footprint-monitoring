import { useEffect, useMemo, useState } from "react";
import { createGoal, deleteGoal, getGoals, updateGoal } from "../../services/api";
import Pagination from "../../components/Pagination";
import "./sustainability-pages.css";

const PAGE_SIZE = 5;

const getInitialForm = () => {
  const now = new Date();
  return { targetEmission: "", month: now.getMonth() + 1, year: now.getFullYear() };
};

function Goals() {
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(getInitialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [page, setPage] = useState(1);

  const now = new Date();

  const load = async () => {
    setLoading(true);
    try {
      setGoals((await getGoals()) || []);
      setError("");
    } catch (e) {
      setError(e.message || "Could not load your goals.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const currentGoal = useMemo(() => {
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    return goals.find((goal) => Number(goal.month) === currentMonth && Number(goal.year) === currentYear) || null;
  }, [goals]);

  const pageCount = Math.max(1, Math.ceil(goals.length / PAGE_SIZE));
  const visibleGoals = useMemo(
    () => goals.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [goals, page]
  );

  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  const openAdd = () => {
    setEditingId(null);
    setForm(getInitialForm());
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const openEdit = (goal) => {
    setEditingId(goal.id);
    setForm({
      targetEmission: String(goal.targetEmission ?? ""),
      month: Number(goal.month),
      year: Number(goal.year),
    });
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const closeForm = () => {
    if (saving) return;
    setShowForm(false);
    setEditingId(null);
    setError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setSaving(true);

    const payload = {
      targetEmission: Number(form.targetEmission),
      month: Number(form.month),
      year: Number(form.year),
    };

    try {
      if (editingId) {
        await updateGoal(editingId, payload);
        setNotice("Goal updated successfully.");
      } else {
        await createGoal(payload);
        setNotice("Monthly goal created successfully.");
      }
      setShowForm(false);
      setEditingId(null);
      setForm(getInitialForm());
      setPage(1);
      await load();
    } catch (e) {
      setError(e.message || (editingId ? "Could not update the goal." : "Could not create the goal."));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this carbon goal?")) return;
    setBusyId(id);
    setError("");
    try {
      await deleteGoal(id);
      setNotice("Goal deleted successfully.");
      await load();
    } catch (e) {
      setError(e.message || "Could not delete the goal.");
    } finally {
      setBusyId(null);
    }
  };

  const monthName = (month) => new Date(2000, Number(month) - 1, 1).toLocaleString("en", { month: "long" });
  const goalProgress = Math.min(100, Math.max(0, Number(currentGoal?.progressPercent || 0)));

  return (
    <div className="m3-page goals-workspace">
      <header className="goals-page-header">
        <div>
          <span className="m3-page-eyebrow goals-dark-eyebrow">GOALS &amp; TARGETS</span>
          <h1>Turn your footprint into a target.</h1>
          <p>Set a monthly carbon-emission target and use your dashboard to stay on track.</p>
        </div>
        <button type="button" className="goals-add-btn" onClick={openAdd}>
          <span aria-hidden="true">＋</span> Add goal
        </button>
      </header>

      {notice && <div className="goals-notice">{notice}</div>}
      {error && !showForm && <div className="m3-form-error">{error}</div>}

      {currentGoal && (
        <section className="goal-current-card">
          <div className="goal-current-icon" aria-hidden="true">🎯</div>
          <div className="goal-current-copy">
            <span className="goals-section-kicker">CURRENT MONTH</span>
            <h2>{monthName(currentGoal.month)} {currentGoal.year} goal</h2>
            <p>Keep your monthly emissions within your chosen target.</p>
          </div>
          <div className="goal-current-metric">
            <span>Current</span>
            <strong>{Number(currentGoal.currentEmission || 0).toFixed(1)} kg</strong>
          </div>
          <div className="goal-current-metric">
            <span>Target</span>
            <strong>{Number(currentGoal.targetEmission || 0).toFixed(1)} kg</strong>
          </div>
          <div className="goal-current-progress">
            <div><span>{goalProgress.toFixed(0)}% used</span><b>{currentGoal.status}</b></div>
            <div className="goal-progress-track"><span style={{ width: `${goalProgress}%` }} /></div>
          </div>
        </section>
      )}

      <section className="goals-history-panel">
        <div className="goals-history-head">
          <div>
            <span className="goals-section-kicker">YOUR TARGETS</span>
            <h2>Goal history</h2>
            <p>Review your monthly targets and adjust upcoming goals when needed.</p>
          </div>
          <span className="goals-count-pill">{goals.length} {goals.length === 1 ? "goal" : "goals"}</span>
        </div>

        {loading && <p className="m3-muted">Loading goals…</p>}
        {!loading && !goals.length && (
          <div className="goals-empty">
            <div>🎯</div>
            <b>No goals yet</b>
            <small>Set your first monthly target to start measuring progress.</small>
            <button type="button" onClick={openAdd}>Create your first goal →</button>
          </div>
        )}

        {!loading && visibleGoals.length > 0 && (
          <div className="goals-history-list">
            {visibleGoals.map((goal) => {
              const progress = Math.min(100, Math.max(0, Number(goal.progressPercent || 0)));
              return (
                <article className="goal-history-row" key={goal.id}>
                  <div className="goal-month-badge">
                    <span>{monthName(goal.month).slice(0, 3).toUpperCase()}</span>
                    <strong>{goal.year}</strong>
                  </div>
                  <div className="goal-history-main">
                    <div className="goal-history-title">
                      <h3>{monthName(goal.month)} {goal.year}</h3>
                      <span className={`goal-status-pill ${String(goal.status || "").toLowerCase()}`}>{goal.status}</span>
                    </div>
                    <p>Target <b>{Number(goal.targetEmission || 0).toFixed(2)} kg</b> · Current <b>{Number(goal.currentEmission || 0).toFixed(2)} kg</b></p>
                    <div className="goal-history-track"><span style={{ width: `${progress}%` }} /></div>
                  </div>
                  <div className="goal-history-progress">
                    <strong>{progress.toFixed(0)}%</strong>
                    <span>used</span>
                  </div>
                  <div className="goal-history-actions">
                    <button type="button" onClick={() => openEdit(goal)}>Edit</button>
                    <button type="button" className="delete" disabled={busyId === goal.id} onClick={() => remove(goal.id)}>{busyId === goal.id ? "Deleting…" : "Delete"}</button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <Pagination page={page} pageCount={pageCount} onChange={setPage} label="goals" totalItems={goals.length} alwaysShow />
      </section>

      {showForm && (
        <div className="goals-modal-backdrop" onClick={closeForm}>
          <div className="goals-modal" onClick={(event) => event.stopPropagation()}>
            <div className="goals-modal-head">
              <div>
                <span className="goals-section-kicker">{editingId ? "UPDATE TARGET" : "NEW TARGET"}</span>
                <h2>{editingId ? "Edit monthly goal" : "Create a monthly goal"}</h2>
                <p>Choose a realistic carbon target for one month.</p>
              </div>
              <button type="button" className="goals-modal-close" onClick={closeForm} aria-label="Close">×</button>
            </div>

            {error && <div className="m3-form-error">{error}</div>}

            <form onSubmit={submit} className="goals-modal-form">
              <label>Target emission (kg CO₂e)
                <input type="number" min="0.01" step="0.01" value={form.targetEmission} onChange={(e) => setForm({ ...form, targetEmission: e.target.value })} required placeholder="e.g. 50" autoFocus />
                <small>Set the maximum carbon emissions you want to use during the selected month.</small>
              </label>
              <div className="goals-modal-row">
                <label>Month
                  <select value={form.month} onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}>
                    {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{monthName(i + 1)}</option>)}
                  </select>
                </label>
                <label>Year
                  <input type="number" min={now.getFullYear()} value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} required />
                </label>
              </div>
              <div className="goals-modal-tip"><span>✓</span><div><b>CarbonTrack will track this automatically</b><small>Your activity emissions are compared with this target throughout the month.</small></div></div>
              <div className="goals-modal-actions">
                <button type="button" className="secondary" onClick={closeForm}>Cancel</button>
                <button type="submit" className="primary" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes →" : "Create goal →"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Goals;
