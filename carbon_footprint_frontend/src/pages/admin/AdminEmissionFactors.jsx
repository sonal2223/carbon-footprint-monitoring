import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getCategories,
  getActivityTypes,
  getEmissionFactors,
  createEmissionFactor,
  updateEmissionFactor,
  deleteEmissionFactor,
} from "../../services/api";
import "./admin.css";
import PageHero from "../../components/PageHero";
import AdminActionIcon from "../../components/AdminActionIcon";
import { getCategoryImage } from "../../utils/categoryImages.js";

const PAGE_SIZE = 10;

const EMPTY_FORM = {
  categoryId: "",
  activityTypeId: "",
  emissionFactor: "",
  unit: "kg CO2e",
  sourceName: "IPCC",
  sourceVersion: "",
  effectiveFrom: "",
  effectiveTo: "",
  status: "ACTIVE",
  remarks: "",
};

function toDateInputValue(value) {
  if (!value) return "";
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  const raw = String(value).trim();
  const match = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

function normalizeDateForApi(value) {
  const normalized = toDateInputValue(value);
  return normalized || null;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${toDateInputValue(value)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function AdminEmissionFactors() {
  const [categories, setCategories] = useState([]);
  const [activityTypes, setActivityTypes] = useState([]);
  const [factors, setFactors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [page, setPage] = useState(1);
  const [factorStep, setFactorStep] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [cats, types, factorList] = await Promise.all([
        getCategories(),
        getActivityTypes(),
        getEmissionFactors(),
      ]);
      setCategories(cats || []);
      setActivityTypes(types || []);
      setFactors(factorList || []);
    } catch (err) {
      setError(err.message || "Could not load emission factors.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);


  const totalPages = Math.max(1, Math.ceil(factors.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedFactors = useMemo(
    () => factors.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [factors, safePage]
  );

  const activityName = (id) =>
    activityTypes.find((a) => String(a.activityTypeId ?? a.id) === String(id))?.activityName || "—";

  const activityTypeById = (id) =>
    activityTypes.find((a) => String(a.activityTypeId ?? a.id) === String(id));

  const categoryName = (id) =>
    categories.find((c) => String(c.categoryId ?? c.id) === String(id))?.categoryName || "—";

  const openAddForm = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFactorStep(1);
    setShowForm(true);
  };

  const openEditForm = (f) => {
    const type = activityTypeById(f.activityTypeId);
    setEditingId(f.emissionFactorId ?? f.id);
    setForm({
      categoryId: String(f.categoryId ?? type?.categoryId ?? ""),
      activityTypeId: String(f.activityTypeId ?? ""),
      emissionFactor: f.emissionFactor ?? "",
      unit: f.unit || "kg CO2e",
      sourceName: f.sourceName || "IPCC",
      sourceVersion: f.sourceVersion || "",
      effectiveFrom: toDateInputValue(f.effectiveFrom),
      effectiveTo: toDateInputValue(f.effectiveTo),
      status: f.status || "ACTIVE",
      remarks: f.remarks || "",
    });
    setFactorStep(1);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFactorStep(1);
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const selectedActivityTypes = activityTypes.filter((a) => {
    if (!form.categoryId) return false;
    return String(a.categoryId ?? "") === String(form.categoryId);
  });

  const goFactorStep = (next) => {
    setError("");
    if (next === 2 && !form.categoryId) {
      setError("Category is mandatory.");
      return;
    }
    if (next === 3 && !form.activityTypeId) {
      setError("Activity type is mandatory.");
      return;
    }
    setFactorStep(next);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.categoryId) {
      setError("Category is mandatory.");
      return;
    }
    if (!form.activityTypeId) {
      setError("Activity type is mandatory.");
      return;
    }
    if (form.emissionFactor === "" || Number(form.emissionFactor) <= 0) {
      setError("Emission factor must be a positive number.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        activityTypeId: Number(form.activityTypeId),
        emissionFactor: Number(form.emissionFactor),
        unit: form.unit.trim(),
        sourceName: form.sourceName?.trim() || null,
        sourceVersion: form.sourceVersion?.trim() || null,
        // HTML date inputs and PostgreSQL LocalDate both use YYYY-MM-DD.
        // Keep the value as a date-only string so timezone conversion can
        // never move the saved date to the previous/next day.
        effectiveFrom: normalizeDateForApi(form.effectiveFrom),
        effectiveTo: normalizeDateForApi(form.effectiveTo),
        status: form.status,
        remarks: form.remarks?.trim() || null,
      };
      if (payload.effectiveFrom && payload.effectiveTo && payload.effectiveTo < payload.effectiveFrom) {
        setError("Effective-to date cannot be before effective-from date.");
        setSaving(false);
        return;
      }

      const saved = editingId
        ? await updateEmissionFactor(editingId, payload)
        : await createEmissionFactor(payload);
      const savedId = saved?.emissionFactorId ?? editingId;
      if (saved && savedId != null) {
        setFactors((current) => current.map((item) =>
          String(item.emissionFactorId ?? item.id) === String(savedId) ? saved : item
        ));
      }
      // Re-read from the API after every save. This catches database-side
      // normalization and guarantees the displayed date is the persisted date.
      await load();
      setNotice(editingId ? "Emission factor updated successfully." : "Emission factor created successfully.");
      closeForm();
    } catch (err) {
      setError(err.message || "Could not save emission factor.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this emission factor?")) return;
    setBusyId(id);
    setError("");
    try {
      await deleteEmissionFactor(id);
      setNotice("Emission factor deleted.");
      load();
    } catch (err) {
      setError(err.message || "Could not delete emission factor.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <PageHero
        eyebrow="MASTER DATA"
        title="Emission factor management"
        description="Maintain the reference factors used to calculate carbon emissions from logged activities."
        icon="leaf"
        badge="FACTORS"
      />

      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}
      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-toolbar">
        <p className="admin-empty" style={{ padding: 0 }}>
          Carbon Emission = Quantity × Emission Factor. Reference public sources like IPCC, EPA or DEFRA.
        </p>
        <button className="admin-btn-primary" onClick={openAddForm}>
          + Add emission factor
        </button>
      </div>

      <div className="admin-panel">
        {loading && <p className="admin-loading">Loading emission factors…</p>}
        {!loading && factors.length === 0 && (
          <p className="admin-empty">No emission factors yet. Add one above.</p>
        )}
        {!loading && factors.length > 0 && (
          <>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Activity</th>
                <th>Factor</th>
                <th>Source</th>
                <th>Effective period</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pagedFactors.map((f) => {
                const id = f.emissionFactorId ?? f.id;
                return (
                  <tr key={id}>
                    <td>{f.activityName || activityName(f.activityTypeId)}</td>
                    <td>{f.emissionFactor} {f.unit}</td>
                    <td>{f.sourceName} {f.sourceVersion ? `(${f.sourceVersion})` : ""}</td>
                    <td><span className="admin-date-value">{formatDate(f.effectiveFrom)}{f.effectiveTo ? ` – ${formatDate(f.effectiveTo)}` : " – Open ended"}</span></td>
                    <td>
                      <span className={`admin-badge ${(f.status || "").toLowerCase()}`}>{f.status}</span>
                    </td>
                    <td className="admin-table-actions">
                      <AdminActionIcon
                        type="edit"
                        label={`Edit ${f.activityName || "emission factor"}`}
                        onClick={() => openEditForm(f)}
                      />
                      <AdminActionIcon
                        type="delete"
                        label={`Delete ${f.activityName || "emission factor"}`}
                        disabled={busyId === id}
                        onClick={() => handleDelete(id)}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {factors.length > 0 && (
            <div className="admin-pagination" aria-label="Emission factor pagination">
              <span className="admin-pagination-info">
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, factors.length)} of {factors.length}
              </span>
              <div className="admin-pagination-controls">
                <button
                  type="button"
                  className="admin-page-btn"
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  disabled={safePage === 1}
                >
                  Prev
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map((number) => (
                  <button
                    key={number}
                    type="button"
                    className={`admin-page-btn${number === safePage ? " active" : ""}`}
                    onClick={() => setPage(number)}
                    aria-current={number === safePage ? "page" : undefined}
                  >
                    {number}
                  </button>
                ))}
                <button
                  type="button"
                  className="admin-page-btn"
                  onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                  disabled={safePage === totalPages}
                >
                  Next
                </button>
              </div>
            </div>
          )}
          </>
        )}
      </div>

      {showForm && (
        <div className="admin-modal-backdrop" onClick={closeForm}>
          <div className="admin-modal admin-wizard-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-wizard-heading">
              <div><span className="admin-wizard-kicker">EMISSION FACTOR SETUP</span><h3>{editingId ? "Edit emission factor" : "Add emission factor"}</h3><p>Complete the factor configuration with a controlled three-step workflow.</p></div>
            </div>

            <div className="admin-wizard-progress">
              {["Category", "Activity type", "Factor details"].map((label, index) => {
                const number = index + 1;
                const canOpen = number <= factorStep || editingId;
                return (
                  <div key={label} className="admin-wizard-progress-wrap">
                    <button
                      type="button"
                      className={`admin-wizard-progress-item ${factorStep >= number ? "active" : ""}`}
                      onClick={() => canOpen && goFactorStep(number)}
                      disabled={!canOpen}
                      aria-label={`Go to ${label}`}
                    >
                      <div className="admin-wizard-step-circle">{factorStep > number ? "✓" : number}</div><span>{label}</span>
                    </button>
                    {number < 3 && <div className={`admin-wizard-step-line ${factorStep > number ? "complete" : ""}`} />}
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSubmit}>
              {factorStep === 1 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title"><span>01</span><div><h4>Select category</h4><p>Start by selecting the emissions category for this factor.</p></div></div>
                  <div className="admin-category-picker admin-category-picker-wizard" role="radiogroup" aria-label="Select category">
                    {categories.filter((c) => c.status !== "INACTIVE").map((c) => {
                      const id = c.categoryId ?? c.id;
                      const selected = String(form.categoryId) === String(id);
                      return (
                        <button type="button" key={id} className={`admin-category-pick-card admin-category-pick-card-wizard${selected ? " selected" : ""}`} onClick={() => setForm((prev) => ({ ...prev, categoryId: String(id), activityTypeId: "" }))}>
                          <span className="admin-category-pick-image"><img src={getCategoryImage(c)} alt="" /><span style={{ background: `${c.colorCode || "#0f7a44"}44` }} /></span>
                          <span>{c.categoryName}</span>{selected && <b className="admin-picker-check">✓</b>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {factorStep === 2 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title"><span>02</span><div><h4>Select activity type</h4><p>Choose the activity to which this emission factor applies.</p></div></div>
                  <div className="admin-wizard-context"><span>Selected category</span><strong>{categoryName(form.categoryId)}</strong></div>
                  {selectedActivityTypes.length === 0 ? (
                    <div className="admin-no-activities">No activity types are configured for this category.</div>
                  ) : (
                    <div className="admin-activity-picker admin-activity-picker-wizard" role="radiogroup" aria-label="Select activity type">
                      {selectedActivityTypes.map((a) => {
                        const id = a.activityTypeId ?? a.id;
                        const selected = String(form.activityTypeId) === String(id);
                        return (
                          <button type="button" key={id} className={`admin-activity-pick-card${selected ? " selected" : ""}`} onClick={() => setForm((prev) => ({ ...prev, activityTypeId: String(id) }))}>
                            <span className="admin-activity-pick-icon">{a.icon || "•"}</span><span><strong>{a.activityName}</strong><small>{a.unit}</small></span>{selected && <b className="admin-picker-check">✓</b>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {factorStep === 3 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title"><span>03</span><div><h4>Factor details</h4><p>Define the calculation factor, source and validity period.</p></div><em>{activityName(form.activityTypeId)}</em></div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Emission factor *</label><input type="number" step="0.0001" min="0" value={form.emissionFactor} onChange={handleChange("emissionFactor")} placeholder="e.g. 0.171" required /></div>
                    <div className="admin-form-group"><label>Unit</label><input value={form.unit} onChange={handleChange("unit")} placeholder="kg CO2e / km" /></div>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Source</label><select value={form.sourceName} onChange={handleChange("sourceName")}><option value="IPCC">IPCC</option><option value="EPA">EPA</option><option value="DEFRA">DEFRA</option><option value="Custom">Custom</option></select></div>
                    <div className="admin-form-group"><label>Source version</label><input value={form.sourceVersion} onChange={handleChange("sourceVersion")} placeholder="e.g. 2026" /></div>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Effective from</label><input type="date" value={form.effectiveFrom} onChange={handleChange("effectiveFrom")} /></div>
                    <div className="admin-form-group"><label>Effective to</label><input type="date" value={form.effectiveTo} onChange={handleChange("effectiveTo")} /></div>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Status</label><select value={form.status} onChange={handleChange("status")}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
                    <div className="admin-form-group"><label>Remarks</label><input value={form.remarks} onChange={handleChange("remarks")} placeholder="Optional internal remarks" /></div>
                  </div>
                  <div className="admin-wizard-review"><span>Factor summary</span><strong>{form.emissionFactor || "—"} {form.unit}</strong><small>{categoryName(form.categoryId)} · {activityName(form.activityTypeId)} · {form.sourceName}{form.sourceVersion ? ` (${form.sourceVersion})` : ""}</small></div>
                </div>
              )}

              <div className="admin-modal-actions admin-wizard-actions">
                <button type="button" className="admin-btn-secondary" onClick={factorStep === 1 ? closeForm : () => goFactorStep(factorStep - 1)}>{factorStep === 1 ? "Cancel" : "← Back"}</button>
                {factorStep < 3 ? <button type="button" className="admin-btn-primary" onClick={() => goFactorStep(factorStep + 1)}>Continue <span>→</span></button> : <button type="submit" className="admin-btn-primary" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Save emission factor"}</button>}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminEmissionFactors;
