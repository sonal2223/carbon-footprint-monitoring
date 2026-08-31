import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  getCategories,
  getMyActivities,
  updateActivityLog,
  deleteActivityLog,
} from "../../services/api";
import "./user.css";
import PageHero from "../../components/PageHero";
import { formatDisplayDate } from "../../utils/date";
import { getCategoryImage } from "../../utils/categoryImages.js";

const PAGE_SIZE = 8;

function ActivityHistory() {
  const [categories, setCategories] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [filters, setFilters] = useState({ categoryId: "", from: "", to: "" });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ quantity: "", activityDate: "", notes: "" });
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [cats, data] = await Promise.all([getCategories(), getMyActivities(filters)]);
      setCategories(cats || []);
      setActivities(
        (data || [])
          .slice()
          .sort((a, b) => String(b.activityDate || "").localeCompare(String(a.activityDate || "")))
      );
    } catch (err) {
      setError(err.message || "Could not load your activity history.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  const updateFilter = (field, value) => {
    const nextFilters = { ...filters, [field]: value };

    if (nextFilters.from && nextFilters.to && nextFilters.from > nextFilters.to) {
      setError("From date cannot be later than To date.");
      return;
    }

    setError("");
    setNotice("");
    setFilters(nextFilters);
  };

  const hasFilters = Object.values(filters).some(Boolean);

  const searchedActivities = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return activities;
    return activities.filter((a) =>
      [a.categoryName, a.activityName, a.notes, a.unit]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [activities, search]);

  const totalPages = Math.max(1, Math.ceil(searchedActivities.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedActivities = useMemo(
    () => searchedActivities.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [searchedActivities, safePage]
  );

  useEffect(() => {
    setPage(1);
  }, [search, filters]);

  const resultLabel = useMemo(() => {
    if (loading) return "Loading activity records…";
    if (activities.length === 0) return "No activity records found";
    return `${searchedActivities.length} ${searchedActivities.length === 1 ? "activity" : "activities"} found`;
  }, [activities.length, loading, searchedActivities.length]);

  const openEdit = (activity) => {
    setEditing(activity);
    setEditForm({
      quantity: activity.quantity,
      activityDate: String(activity.activityDate || "").slice(0, 10),
      notes: activity.notes || "",
    });
    setError("");
    setNotice("");
  };

  const closeEdit = () => setEditing(null);

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    if (!editForm.quantity || Number(editForm.quantity) <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }
    if (!editForm.activityDate) {
      setError("Please select an activity date.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const id = editing.activityLogId ?? editing.id;
      await updateActivityLog(id, {
        quantity: Number(editForm.quantity),
        activityDate: editForm.activityDate,
        notes: editForm.notes,
      });
      setNotice("Activity updated successfully.");
      closeEdit();
      await load();
    } catch (err) {
      setError(err.message || "Could not update activity.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this activity log? This action cannot be undone.")) return;
    setBusyId(id);
    setError("");
    setNotice("");
    try {
      await deleteActivityLog(id);
      setNotice("Activity deleted successfully.");
      await load();
    } catch (err) {
      setError(err.message || "Could not delete activity.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="DAILY TRACKING"
        title="Activity history"
        description="Review, edit and understand the activities that make up your carbon footprint."
        icon="history"
        badge="HISTORY"
      />

      {notice && <div className="user-alert user-alert-success">{notice}</div>}
      {error && <div className="user-alert user-alert-error">{error}</div>}

      <div className="user-toolbar">
        <div className="user-toolbar-filters">
          <div className="user-filter-field user-history-search-field">
            <label htmlFor="history-search">Search</label>
            <input
              id="history-search"
              type="search"
              className="user-input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search category, activity or notes…"
            />
          </div>

          <div className="user-filter-field">
            <label htmlFor="history-category">Category</label>
            <select
              id="history-category"
              className="user-select"
              value={filters.categoryId}
              onChange={(e) => updateFilter("categoryId", e.target.value)}
            >
              <option value="">All categories</option>
              {categories.filter((c) => c.status !== "INACTIVE").map((c) => (
                <option key={c.categoryId ?? c.id} value={c.categoryId ?? c.id}>
                  {c.categoryName}
                </option>
              ))}
            </select>
          </div>

          <div className="user-filter-field">
            <label htmlFor="history-from">From date</label>
            <input id="history-from" type="date" className="user-input" value={filters.from} onChange={(e) => updateFilter("from", e.target.value)} />
          </div>

          <div className="user-filter-field">
            <label htmlFor="history-to">To date</label>
            <input id="history-to" type="date" className="user-input" value={filters.to} onChange={(e) => updateFilter("to", e.target.value)} />
          </div>

        </div>

        <Link to="/user/log-activity" className="user-btn-primary" style={{ textDecoration: "none" }}>
          + Log activity
        </Link>
      </div>

      <p className="user-result-meta">
        {resultLabel}{hasFilters ? " · Filters applied" : ""}{search ? " · Search applied" : ""}
      </p>

      <div className="user-panel">
        {loading && <p className="user-loading">Loading your activities…</p>}

        {!loading && activities.length === 0 && (
          <p className="user-empty">No activities found for the selected filters.</p>
        )}

        {!loading && activities.length > 0 && searchedActivities.length === 0 && (
          <p className="user-empty">No activities match your search.</p>
        )}

        {!loading && searchedActivities.length > 0 && (
          <>
            <div className="user-table-wrap">
              <table className="user-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category</th>
                    <th>Activity</th>
                    <th>Quantity</th>
                    <th>Emission</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pagedActivities.map((a) => {
                    const id = a.activityLogId ?? a.id;
                    return (
                      <tr key={id}>
                        <td><span className="user-date-value">{formatDisplayDate(a.activityDate)}</span></td>
                        <td>
                          <span className="user-history-category">
                            <span className="user-history-category-image"><img src={getCategoryImage(a)} alt="" /></span>
                            <span>{a.categoryName}</span>
                          </span>
                        </td>
                        <td>{a.activityName}</td>
                        <td>{a.quantity} {a.unit}</td>
                        <td><span className="user-badge">{Number(a.totalEmission).toFixed(2)} kg</span></td>
                        <td>{a.notes || "—"}</td>
                        <td className="user-table-actions">
                          <button type="button" className="user-icon-btn user-icon-btn-edit" onClick={() => openEdit(a)} title={`Edit ${a.activityName || "activity"}`} aria-label={`Edit ${a.activityName || "activity"}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                            </svg>
                          </button>
                          <button type="button" className="user-icon-btn user-icon-btn-delete" disabled={busyId === id} onClick={() => handleDelete(id)} title={`Delete ${a.activityName || "activity"}`} aria-label={`Delete ${a.activityName || "activity"}`}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v5M14 11v5" />
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="user-pagination" aria-label="Activity history pagination">
              <span className="user-pagination-info">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, searchedActivities.length)} of {searchedActivities.length}
              </span>
              <div className="user-pagination-controls">
                <button type="button" className="user-page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={safePage === 1}>Prev</button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                  <button key={number} type="button" className={`user-page-btn${number === safePage ? " active" : ""}`} onClick={() => setPage(number)} aria-current={number === safePage ? "page" : undefined}>{number}</button>
                ))}
                <button type="button" className="user-page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={safePage === totalPages}>Next</button>
              </div>
            </div>
          </>
        )}
      </div>

      {editing && (
        <div className="user-modal-backdrop" onClick={closeEdit}>
          <div className="user-modal" onClick={(e) => e.stopPropagation()}>
            <h3>Edit activity — {editing.activityName}</h3>
            <form onSubmit={handleEditSubmit}>
              <div className="user-form-row">
                <div className="user-form-group">
                  <label>Quantity ({editing.unit}) *</label>
                  <input type="number" min="0" step="0.01" value={editForm.quantity} onChange={(e) => setEditForm((prev) => ({ ...prev, quantity: e.target.value }))} required />
                </div>
                <div className="user-form-group">
                  <label>Date *</label>
                  <input type="date" value={editForm.activityDate} onChange={(e) => setEditForm((prev) => ({ ...prev, activityDate: e.target.value }))} required />
                </div>
              </div>
              <div className="user-form-group">
                <label>Notes</label>
                <textarea value={editForm.notes} onChange={(e) => setEditForm((prev) => ({ ...prev, notes: e.target.value }))} placeholder="Add an optional note" />
              </div>
              <div className="user-form-actions">
                <button type="button" className="user-btn-secondary" onClick={closeEdit}>Cancel</button>
                <button type="submit" className="user-btn-primary" disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ActivityHistory;
