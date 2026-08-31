import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getCategories,
  getActivityTypes,
  createActivityType,
  updateActivityType,
  deleteActivityType,
} from "../../services/api";
import "./admin.css";
import PageHero from "../../components/PageHero";
import AdminActionIcon from "../../components/AdminActionIcon";
import { getCategoryImage } from "../../utils/categoryImages.js";

const EMPTY_FORM = {
  categoryId: "",
  activityCode: "",
  activityName: "",
  description: "",
  unit: "",
  minQuantity: 0,
  maxQuantity: "",
  defaultQuantity: "",
  displayOrder: 1,
  icon: "🚗",
  status: "ACTIVE",
  remarks: "",
};

const PAGE_SIZE = 8;

function AdminActivityTypes() {
  const [categories, setCategories] = useState([]);
  const [activityTypes, setActivityTypes] = useState([]);
  const [filterCategory, setFilterCategory] = useState("");
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [activityStep, setActivityStep] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [cats, types] = await Promise.all([
        getCategories(),
        getActivityTypes(filterCategory || undefined),
      ]);
      setCategories(cats || []);
      setActivityTypes(types || []);
    } catch (err) {
      setError(err.message || "Could not load activity types.");
    } finally {
      setLoading(false);
    }
  }, [filterCategory]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [filterCategory, filterStatus, search]);

  const categoryName = (id) =>
    categories.find((c) => String(c.categoryId ?? c.id) === String(id))?.categoryName || "—";

  const filteredTypes = useMemo(() => {
    const term = search.trim().toLowerCase();
    return activityTypes.filter((a) => {
      if (filterStatus !== "ALL" && (a.status || "").toUpperCase() !== filterStatus) return false;
      if (!term) return true;
      const name = (a.activityName || "").toLowerCase();
      const code = (a.activityCode || "").toLowerCase();
      const id = String(a.activityTypeId ?? a.id ?? "").toLowerCase();
      return name.includes(term) || code.includes(term) || id.includes(term);
    });
  }, [activityTypes, search, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredTypes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedTypes = filteredTypes.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const openAddForm = () => {
    // IMPORTANT: the Add button only opens a draft wizard.
    // The API is called only after the administrator reaches Step 3
    // and explicitly clicks Save activity type.
    setEditingId(null);
    setForm({ ...EMPTY_FORM, categoryId: filterCategory || "" });
    setActivityStep(1);
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const openEditForm = (item) => {
    setEditingId(item.activityTypeId ?? item.id);
    setForm({
      categoryId: item.categoryId || "",
      activityCode: item.activityCode || "",
      activityName: item.activityName || "",
      description: item.description || "",
      unit: item.unit || "",
      minQuantity: item.minQuantity ?? 0,
      maxQuantity: item.maxQuantity ?? "",
      defaultQuantity: item.defaultQuantity ?? "",
      displayOrder: item.displayOrder ?? 1,
      icon: item.icon || "🚗",
      status: item.status || "ACTIVE",
      remarks: item.remarks || "",
    });
    setActivityStep(1);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setActivityStep(1);
  };

  const goActivityStep = (nextStep) => {
    setError("");
    setNotice("");
    const target = Math.max(1, Math.min(3, nextStep));

    // New activity types must be completed in order. These transitions
    // only update local draft state; they never create/update a record.
    if (target > activityStep) {
      if (activityStep === 1 && !form.categoryId) {
        setError("Category is mandatory before continuing.");
        return;
      }
      if (activityStep === 2) {
        if (!form.activityName.trim()) {
          setError("Activity name is mandatory before continuing.");
          return;
        }
        if (!form.unit.trim()) {
          setError("Unit is mandatory before continuing.");
          return;
        }
      }
    }

    setActivityStep(target);
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // HARD GUARD: Step 1/2 are draft-only. Never create/update early.
    if (activityStep !== 3) {
      return;
    }

    if (!form.categoryId) {
      setError("Category is mandatory.");
      return;
    }
    if (!form.activityName.trim()) {
      setError("Activity name is mandatory.");
      return;
    }
    if (!form.unit.trim()) {
      setError("Unit is mandatory.");
      return;
    }
    if (form.minQuantity === "" || form.minQuantity < 0) {
      setError("Min quantity is required and cannot be negative.");
      return;
    }
    if (form.maxQuantity === "" || form.maxQuantity < 0) {
      setError("Max quantity is required and cannot be negative.");
      return;
    }
    if (Number(form.maxQuantity) < Number(form.minQuantity)) {
      setError("Max quantity must be greater than or equal to min quantity.");
      return;
    }
    if (form.defaultQuantity === "" || form.defaultQuantity < 0) {
      setError("Default quantity is required and cannot be negative.");
      return;
    }
    if (Number(form.defaultQuantity) < Number(form.minQuantity) || Number(form.defaultQuantity) > Number(form.maxQuantity)) {
      setError("Default quantity must be between min and max quantity.");
      return;
    }
    if (form.displayOrder === "" || Number(form.displayOrder) < 1) {
      setError("Display order is required and must be at least 1.");
      return;
    }
    if (!form.status) {
      setError("Status is required.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        categoryId: Number(form.categoryId),
        activityCode: form.activityCode?.trim() || null,
        activityName: form.activityName.trim(),
        description: form.description?.trim() || null,
        unit: form.unit.trim(),
        minQuantity: form.minQuantity === "" ? null : Number(form.minQuantity),
        maxQuantity: form.maxQuantity === "" ? null : Number(form.maxQuantity),
        defaultQuantity: form.defaultQuantity === "" ? null : Number(form.defaultQuantity),
        displayOrder: form.displayOrder === "" ? null : Number(form.displayOrder),
        icon: form.icon?.trim() || null,
        status: form.status,
        remarks: form.remarks?.trim() || null,
      };
      const saved = editingId
        ? await updateActivityType(editingId, payload)
        : await createActivityType(payload);
      const savedId = saved?.activityTypeId ?? editingId;
      if (saved && savedId != null) {
        setActivityTypes((current) => current.map((item) =>
          String(item.activityTypeId ?? item.id) === String(savedId) ? saved : item
        ));
      }
      await load();
      setNotice(editingId ? "Activity type updated successfully." : "Activity type created successfully.");
      closeForm();
    } catch (err) {
      setError(err.message || "Could not save activity type.");
    } finally {
      setSaving(false);
    }
  };

  const preventEarlyWizardSubmit = (event) => {
    // Prevent Enter in Step 1/2 from submitting the form.
    if (event.key === "Enter" && activityStep < 3) {
      event.preventDefault();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this activity type?")) return;
    setBusyId(id);
    setError("");
    try {
      await deleteActivityType(id);
      setNotice("Activity type deleted.");
      load();
    } catch (err) {
      setError(err.message || "Could not delete activity type.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="MASTER DATA"
        title="Activity type management"
        description="Configure the activities members can log and keep their measurement rules consistent."
        icon="activity"
        badge="ACTIVITY"
      />

      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}
      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-toolbar">
        <div className="admin-search-box">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, code or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="activity-filter-wrap">
          <button
            type="button"
            className={`activity-filter-btn${showFilters ? " active" : ""}`}
            onClick={() => setShowFilters((v) => !v)}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 6h16M7 12h10M10 18h4" /></svg>
            Filters
            {(filterCategory || filterStatus !== "ALL") && <span className="activity-filter-count">{Number(Boolean(filterCategory)) + Number(filterStatus !== "ALL")}</span>}
          </button>
          {showFilters && (
            <div className="activity-filter-popover">
              <div className="activity-filter-head"><strong>Filter activity types</strong><button type="button" onClick={() => { setFilterCategory(""); setFilterStatus("ALL"); }}>Reset</button></div>
              <label>Category<select className="admin-select" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c.categoryId ?? c.id} value={c.categoryId ?? c.id}>{c.categoryName}</option>)}</select></label>
              <label>Status<select className="admin-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}><option value="ALL">All statuses</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></label>
              <button type="button" className="activity-filter-apply" onClick={() => setShowFilters(false)}>Apply filters</button>
            </div>
          )}
        </div>
        <button className="admin-btn-primary activity-add-btn" onClick={openAddForm}>
          <span>＋</span> Add activity type
        </button>
      </div>

      <div className="admin-panel">
        {loading && <p className="admin-loading">Loading activity types…</p>}
        {!loading && filteredTypes.length === 0 && (
          <p className="admin-empty">No activity types found. Add one above.</p>
        )}
        {!loading && filteredTypes.length > 0 && (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Category</th>
                <th>Unit</th>
                <th>Qty range</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedTypes.map((a) => {
                const id = a.activityTypeId ?? a.id;
                return (
                  <tr key={id}>
                    <td>{a.icon || "🚗"} {a.activityName}</td>
                    <td>{a.categoryName || categoryName(a.categoryId)}</td>
                    <td>{a.unit}</td>
                    <td>{a.minQuantity ?? 0} – {a.maxQuantity ?? "∞"}</td>
                    <td>
                      <span className={`admin-badge ${(a.status || "").toLowerCase()}`}>{a.status}</span>
                    </td>
                    <td className="admin-table-actions">
                      <AdminActionIcon
                        type="edit"
                        label={`Edit ${a.activityName || "activity type"}`}
                        onClick={() => openEditForm(a)}
                      />
                      <AdminActionIcon
                        type="delete"
                        label={`Delete ${a.activityName || "activity type"}`}
                        disabled={busyId === id}
                        onClick={() => handleDelete(id)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}

        {!loading && filteredTypes.length > 0 && (
          <div className="admin-pagination">
            <span className="admin-pagination-info">
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredTypes.length)} of{" "}
              {filteredTypes.length}
            </span>
            <div className="admin-pagination-controls">
              <button
                type="button"
                className="admin-page-btn"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={"admin-page-btn" + (n === safePage ? " active" : "")}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button
                type="button"
                className="admin-page-btn"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {showForm && (
        <div className="admin-modal-backdrop" onClick={closeForm}>
          <div className="admin-modal admin-wizard-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-wizard-heading">
              <div>
                <span className="admin-wizard-kicker">ACTIVITY TYPE SETUP</span>
                <h3>{editingId ? "Edit activity type" : "Add activity type"}</h3>
                <p>Complete the activity configuration in three simple steps.</p>
              </div>
            </div>

            <div className="admin-wizard-progress" aria-label="Activity type setup progress">
              {["Category", "Activity details", "Limits & status"].map((label, index) => {
                const number = index + 1;
                const canOpen = Boolean(editingId) || number <= activityStep;
                return (
                  <div key={label} className="admin-wizard-progress-wrap">
                    <button
                      type="button"
                      className={`admin-wizard-progress-item ${activityStep >= number ? "active" : ""}`}
                      onClick={() => canOpen && goActivityStep(number)}
                      disabled={!canOpen}
                      aria-label={`Go to ${label}`}
                    >
                      <div className="admin-wizard-step-circle">{activityStep > number ? "✓" : number}</div>
                      <span>{label}</span>
                    </button>
                    {number < 3 && <div className={`admin-wizard-step-line ${activityStep > number ? "complete" : ""}`} />}
                  </div>
                );
              })}
            </div>

            <form noValidate onSubmit={handleSubmit} onKeyDown={preventEarlyWizardSubmit}>
              {activityStep === 1 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title">
                    <span>01</span>
                    <div><h4>Select category</h4><p>Choose the category this activity belongs to.</p></div>
                  </div>
                  <div className="admin-category-picker admin-category-picker-wizard" role="radiogroup" aria-label="Select category">
                    {categories.filter((c) => c.status !== "INACTIVE").map((c) => {
                      const cid = c.categoryId ?? c.id;
                      const selected = String(form.categoryId) === String(cid);
                      return (
                        <button
                          type="button"
                          key={cid}
                          className={`admin-category-pick-card admin-category-pick-card-wizard${selected ? " selected" : ""}`}
                          onClick={() => setForm((prev) => ({ ...prev, categoryId: cid }))}
                        >
                          <span className="admin-category-pick-image">
                            <img src={getCategoryImage(c)} alt="" />
                            <span style={{ background: `${c.colorCode || "#16a34a"}44` }} />
                          </span>
                          <span>{c.categoryName}</span>
                          {selected && <b className="admin-picker-check">✓</b>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activityStep === 2 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title">
                    <span>02</span>
                    <div><h4>Activity details</h4><p>Define the activity name, code, unit and description.</p></div>
                  </div>
                  <div className="admin-wizard-context">
                    <span>Selected category</span>
                    <strong>{categoryName(form.categoryId)}</strong>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Activity name *</label><input value={form.activityName} onChange={handleChange("activityName")} required placeholder="e.g. Car Travel" /></div>
                    <div className="admin-form-group"><label>Activity code</label><input value={form.activityCode} onChange={handleChange("activityCode")} placeholder="e.g. CAR" /></div>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Unit *</label><input value={form.unit} onChange={handleChange("unit")} placeholder="e.g. km, kWh, kg" required /></div>
                    <div className="admin-form-group"><label>Icon (emoji)</label><input value={form.icon} onChange={handleChange("icon")} /></div>
                  </div>
                  <div className="admin-form-group"><label>Description</label><textarea value={form.description} onChange={handleChange("description")} placeholder="Describe this activity." /></div>
                </div>
              )}

              {activityStep === 3 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-step3-heading"><span>STEP 3</span><strong>Limits &amp; status</strong><small>Complete all Step 3 fields before saving the activity type.</small></div>

                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Min quantity *</label><input type="number" min="0" value={form.minQuantity} onChange={handleChange("minQuantity")} /></div>
                    <div className="admin-form-group"><label>Max quantity *</label><input type="number" min="0" value={form.maxQuantity} onChange={handleChange("maxQuantity")} /></div>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Default quantity *</label><input type="number" min="0" value={form.defaultQuantity} onChange={handleChange("defaultQuantity")} /></div>
                    <div className="admin-form-group"><label>Display order *</label><input type="number" min="1" value={form.displayOrder} onChange={handleChange("displayOrder")} /></div>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Status *</label><select value={form.status} onChange={handleChange("status")}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
                    <div className="admin-form-group"><label>Icon preview</label><div className="admin-wizard-icon-preview">{form.icon || "•"}<span>{form.activityName || "Activity type"}</span></div></div>
                  </div>
                  <div className="admin-form-group"><label>Remarks</label><input value={form.remarks} onChange={handleChange("remarks")} placeholder="Optional internal remarks" /></div>

                  <div className="admin-wizard-review admin-wizard-review-complete">
                    <span>READY TO SAVE</span>
                    <strong>{form.activityName || "Activity type"}</strong>
                    <small>{categoryName(form.categoryId)} · {form.unit || "unit not set"} · Min {form.minQuantity} · Max {form.maxQuantity || "—"} · Default {form.defaultQuantity || "—"} · {form.status}</small>
                  </div>
                </div>
              )}

              <div className="admin-modal-actions admin-wizard-actions">
                <button type="button" className="admin-btn-secondary" onClick={activityStep === 1 ? closeForm : () => goActivityStep(activityStep - 1)}>
                  {activityStep === 1 ? "Cancel" : "← Back"}
                </button>
                {activityStep < 3 ? (
                  <button type="button" className="admin-btn-primary" onClick={() => goActivityStep(activityStep + 1)}>Continue <span>→</span></button>
                ) : (
                  <button type="submit" className="admin-btn-primary" disabled={saving}>{saving ? "Saving…" : (editingId ? "Save changes" : "Save activity type")}</button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminActivityTypes;
