import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getCategories,
  getActivityTypes,
  previewEmission,
  createActivityLog,
} from "../../services/api";
import "./user.css";
import PageHero from "../../components/PageHero";
import { getCategoryImage } from "../../utils/categoryImages.js";

const STEPS = [
  { number: 1, label: "Category" },
  { number: 2, label: "Activity" },
  { number: 3, label: "Details" },
];

function LogActivity() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [activityTypes, setActivityTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  const [form, setForm] = useState({
    categoryId: "",
    activityTypeId: "",
    quantity: "",
    activityDate: new Date().toISOString().slice(0, 10),
    notes: "",
  });

  useEffect(() => {
    async function load() {
      try {
        const [cats, types] = await Promise.all([getCategories(), getActivityTypes()]);
        setCategories((cats || []).filter((c) => c.status !== "INACTIVE"));
        setActivityTypes((types || []).filter((a) => a.status !== "INACTIVE"));
      } catch (err) {
        setError(err.message || "Could not load categories.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredActivityTypes = useMemo(
    () => activityTypes.filter((a) => String(a.categoryId) === String(form.categoryId)),
    [activityTypes, form.categoryId]
  );

  const selectedActivity = useMemo(
    () => activityTypes.find((a) => String(a.activityTypeId ?? a.id) === String(form.activityTypeId)),
    [activityTypes, form.activityTypeId]
  );

  useEffect(() => {
    setPreview(null);
    if (!form.activityTypeId || !form.quantity || Number(form.quantity) <= 0) return;

    const timeout = setTimeout(async () => {
      try {
        const result = await previewEmission(form.activityTypeId, form.quantity);
        setPreview(result);
      } catch {
        setPreview(null);
      }
    }, 350);

    return () => clearTimeout(timeout);
  }, [form.activityTypeId, form.quantity]);

  const handleCategoryChange = (categoryId) => {
    setForm((prev) => ({ ...prev, categoryId: String(categoryId), activityTypeId: "" }));
    setCurrentStep(1);
    setPreview(null);
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const goToActivityStep = () => {
    if (!form.categoryId) {
      setError("Please select a category to continue.");
      return;
    }
    setError("");
    setCurrentStep(2);
  };

  const goToDetailsStep = () => {
    if (!form.activityTypeId) {
      setError("Please select an activity type to continue.");
      return;
    }
    setError("");
    setCurrentStep(3);
  };

  const goBack = () => {
    setError("");
    setCurrentStep((step) => Math.max(1, step - 1));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.categoryId || !form.activityTypeId) {
      setError("Please complete the category and activity selection.");
      return;
    }
    if (!form.quantity || Number(form.quantity) <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }
    if (selectedActivity?.minQuantity != null && Number(form.quantity) < Number(selectedActivity.minQuantity)) {
      setError(`Quantity must be at least ${selectedActivity.minQuantity} ${selectedActivity.unit}.`);
      return;
    }
    if (selectedActivity?.maxQuantity && Number(form.quantity) > Number(selectedActivity.maxQuantity)) {
      setError(`Quantity cannot exceed ${selectedActivity.maxQuantity} ${selectedActivity.unit}.`);
      return;
    }
    if (!form.activityDate) {
      setError("Please select the activity date.");
      return;
    }

    setSaving(true);
    try {
      await createActivityLog({
        categoryId: form.categoryId,
        activityTypeId: form.activityTypeId,
        quantity: Number(form.quantity),
        unit: selectedActivity?.unit,
        activityDate: form.activityDate,
        notes: form.notes,
      });
      navigate("/user/history");
    } catch (err) {
      setError(err.message || "Could not save this activity.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="user-loading">Loading…</p>;

  return (
    <div className="user-log-page user-log-wizard-page">
      <PageHero
        eyebrow="DAILY TRACKING"
        title="Log an activity"
        description="Record an activity in a few simple steps so CarbonTrack can calculate your footprint."
        icon="activity"
        badge="LOG"
      />

      {error && <div className="user-alert user-alert-error">{error}</div>}

      <div className="user-form-card user-wizard-card">
        <div className="user-wizard-heading">
          <div>
            <span className="user-wizard-kicker">ACTIVITY LOG</span>
            <h2>Record your carbon activity</h2>
            <p>Complete the following steps to add an activity to your footprint.</p>
          </div>
          {preview && currentStep === 3 && (
            <div className="user-emission-preview user-emission-preview-compact">
              <span>Estimated emission</span>
              <strong>{Number(preview.totalEmission).toFixed(2)} kg CO₂e</strong>
            </div>
          )}
        </div>

        <div className="user-wizard-progress" aria-label="Activity logging progress">
          {STEPS.map((step, index) => (
            <div key={step.number} className="user-wizard-progress-item-wrap">
              <div className={`user-wizard-progress-item ${currentStep >= step.number ? "active" : ""}`}>
                <div className="user-wizard-step-circle">
                  {currentStep > step.number ? "✓" : step.number}
                </div>
                <span>{step.label}</span>
              </div>
              {index < STEPS.length - 1 && <div className={`user-wizard-step-line ${currentStep > step.number ? "complete" : ""}`} />}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          {currentStep === 1 && (
            <div className="user-wizard-section">
              <div className="user-wizard-section-title">
                <span>01</span>
                <div><h3>Select category</h3><p>Choose the area of your daily footprint you want to record.</p></div>
              </div>

              <div className="user-category-cards user-category-cards-wizard" role="radiogroup" aria-label="Select category">
                {categories.map((c) => {
                  const categoryId = c.categoryId ?? c.id;
                  const selected = String(form.categoryId) === String(categoryId);
                  return (
                    <button
                      key={categoryId}
                      type="button"
                      className={`user-category-card${selected ? " selected" : ""}`}
                      onClick={() => handleCategoryChange(categoryId)}
                      aria-pressed={selected}
                    >
                      <span className="user-category-image">
                        <img src={getCategoryImage(c)} alt="" />
                        <span className="user-category-image-tint" style={{ background: `${c.colorCode || "#16a34a"}44` }} />
                      </span>
                      <span className="user-category-name">{c.categoryName}</span>
                      {selected && <span className="user-category-selected">✓</span>}
                    </button>
                  );
                })}
              </div>

              <div className="user-wizard-actions">
                <button type="button" className="user-btn-secondary" onClick={() => navigate("/user/dashboard")}>Cancel</button>
                <button type="button" className="user-btn-primary" onClick={goToActivityStep}>Continue to Activity <span>→</span></button>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="user-wizard-section">
              <div className="user-wizard-section-title">
                <span>02</span>
                <div><h3>Select activity type</h3><p>Choose the activity that best matches what you want to record.</p></div>
              </div>

              <div className="user-wizard-context">
                <span>Selected category</span>
                <strong>{categories.find((c) => String(c.categoryId ?? c.id) === String(form.categoryId))?.categoryName || "—"}</strong>
              </div>

              {filteredActivityTypes.length === 0 ? (
                <div className="user-no-activities">No active activity types are configured for this category.</div>
              ) : (
                <div className="user-activity-cards user-activity-cards-wizard" role="radiogroup" aria-label="Select activity type">
                  {filteredActivityTypes.map((a) => {
                    const id = a.activityTypeId ?? a.id;
                    const selected = String(form.activityTypeId) === String(id);
                    return (
                      <button key={id} type="button" className={`user-activity-card${selected ? " selected" : ""}`} onClick={() => setForm((prev) => ({ ...prev, activityTypeId: String(id) }))} aria-pressed={selected}>
                        <span className="user-activity-card-icon">{a.icon || "•"}</span>
                        <span><strong>{a.activityName}</strong><small>{a.unit}{a.minQuantity != null || a.maxQuantity != null ? " · quantity limits" : ""}</small></span>
                        {selected && <b className="user-activity-selected">✓</b>}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="user-wizard-actions">
                <button type="button" className="user-btn-secondary" onClick={goBack}>← Back</button>
                <button type="button" className="user-btn-primary" onClick={goToDetailsStep}>Continue to Details <span>→</span></button>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="user-wizard-section">
              <div className="user-wizard-section-title">
                <span>03</span>
                <div><h3>Activity details</h3><p>Enter the quantity, date and any notes for this activity.</p></div>
                <em>{selectedActivity?.activityName || "Selected activity"}</em>
              </div>

              <div className="user-form-row">
                <div className="user-form-group">
                  <label>Quantity {selectedActivity?.unit ? `(${selectedActivity.unit})` : ""} *</label>
                  <input type="number" min="0" step="0.01" value={form.quantity} onChange={handleChange("quantity")} placeholder={selectedActivity?.defaultQuantity ? String(selectedActivity.defaultQuantity) : "e.g. 20"} required />
                </div>
                <div className="user-form-group">
                  <label>Date *</label>
                  <input type="date" value={form.activityDate} onChange={handleChange("activityDate")} required />
                </div>
              </div>

              {preview && (
                <div className="user-emission-preview">
                  <div><span>Emission calculation</span><small>{form.quantity} {selectedActivity?.unit} × {preview.emissionFactor} {preview.unit || ""}</small></div>
                  <strong>{Number(preview.totalEmission).toFixed(2)} kg CO₂e</strong>
                </div>
              )}

              <div className="user-form-group">
                <label>Notes</label>
                <textarea value={form.notes} onChange={handleChange("notes")} placeholder="Optional notes about this activity" />
              </div>

              <div className="user-wizard-actions">
                <button type="button" className="user-btn-secondary" onClick={goBack}>← Back</button>
                <button type="submit" className="user-btn-primary" disabled={saving}>{saving ? "Saving…" : "Save activity"}</button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default LogActivity;
