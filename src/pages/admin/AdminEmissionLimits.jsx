import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createEmissionLimit,
  deleteEmissionLimit,
  getActivityTypes,
  getCategories,
  getEmissionLimits,
  updateEmissionLimit,
} from "../../services/api";
import Pagination from "../../components/Pagination";
import "./content-management.css";
import "./admin.css";

const PAGE_SIZE = 6;

const EMPTY_FORM = {
  scope: "category",
  categoryId: "",
  activityTypeId: "",
  monthlyLimit: "",
  active: true,
};

function AdminEmissionLimits() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [types, setTypes] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [step, setStep] = useState(1);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [limits, categories, activityTypes] =
        await Promise.all([
          getEmissionLimits(),
          getCategories(),
          getActivityTypes(),
        ]);

      setItems(limits || []);
      setCats(categories || []);
      setTypes(activityTypes || []);
    } catch (e) {
      setError(
        e.message || "Could not load emission limits."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const pageCount = Math.max(
    1,
    Math.ceil(items.length / PAGE_SIZE)
  );

  const safePage = Math.min(page, pageCount);

  const visible = useMemo(
    () =>
      items.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE
      ),
    [items, safePage]
  );

  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount);
    }
  }, [page, pageCount]);

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM });
    setStep(1);
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const openEdit = (item) => {
    const isActivity = Boolean(item.activityTypeId);

    setEditingId(item.id);

    setForm({
      scope: isActivity ? "activity" : "category",
      categoryId: item.categoryId
        ? String(item.categoryId)
        : "",
      activityTypeId: item.activityTypeId
        ? String(item.activityTypeId)
        : "",
      monthlyLimit: item.monthlyLimit ?? "",
      active: item.active !== false,
    });

    setStep(1);
    setError("");
    setNotice("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setStep(1);
  };

  const changeScope = (scope) => {
    setForm((current) => ({
      ...current,
      scope,
      categoryId:
        scope === "category"
          ? current.categoryId
          : "",
      activityTypeId:
        scope === "activity"
          ? current.activityTypeId
          : "",
    }));
  };

  const nextStep = (next) => {
    setError("");

    if (next > step) {
      if (step === 1 && !form.scope) {
        return setError(
          "Please select a limit scope."
        );
      }

      if (step === 2) {
        if (
          form.scope === "category" &&
          !form.categoryId
        ) {
          return setError(
            "Please select a category."
          );
        }

        if (
          form.scope === "activity" &&
          !form.activityTypeId
        ) {
          return setError(
            "Please select an activity type."
          );
        }
      }

      if (step === 3) {
        const value = Number(form.monthlyLimit);

        if (
          !Number.isFinite(value) ||
          value <= 0
        ) {
          return setError(
            "Monthly limit must be greater than zero."
          );
        }
      }
    }

    setStep(
      Math.max(
        1,
        Math.min(4, next)
      )
    );
  };

  const save = async (event) => {
    event.preventDefault();

    setError("");

    const monthlyLimit = Number(
      form.monthlyLimit
    );

    if (
      !Number.isFinite(monthlyLimit) ||
      monthlyLimit <= 0
    ) {
      setError(
        "Monthly limit must be greater than zero."
      );

      setStep(3);

      return;
    }

    const payload = {
      categoryId:
        form.scope === "category"
          ? Number(form.categoryId)
          : null,

      activityTypeId:
        form.scope === "activity"
          ? Number(form.activityTypeId)
          : null,

      monthlyLimit,

      active: Boolean(form.active),
    };

    setSaving(true);

    try {
      if (editingId) {
        await updateEmissionLimit(
          editingId,
          payload
        );

        setNotice(
          "Emission limit updated successfully."
        );
      } else {
        await createEmissionLimit(
          payload
        );

        setNotice(
          "Emission limit created successfully."
        );
      }

      setShowForm(false);
      setEditingId(null);
      setStep(1);
      setPage(1);

      await load();
    } catch (e) {
      setError(
        e.message ||
          "Could not save the emission limit."
      );
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (
      !window.confirm(
        "Delete this emission limit? This cannot be undone."
      )
    ) {
      return;
    }

    setBusyId(id);
    setError("");

    try {
      await deleteEmissionLimit(id);

      setNotice(
        "Emission limit deleted."
      );

      await load();
    } catch (e) {
      setError(
        e.message ||
          "Could not delete the limit."
      );
    } finally {
      setBusyId(null);
    }
  };

  const selectedTargetName =
    form.scope === "category"
      ? cats.find(
          (c) =>
            String(
              c.categoryId ?? c.id
            ) ===
            String(form.categoryId)
        )?.categoryName
      : types.find(
          (t) =>
            String(
              t.activityTypeId ?? t.id
            ) ===
            String(form.activityTypeId)
        )?.activityName;

  return (
    <div className="m3-admin-page emission-limit-page">

      {/* =====================================================
          SIMPLE PAGE HEADER
          Styled like User Management / All Users
          ===================================================== */}
      <header
        className="ct-admin-section-heading"
        style={{
          background: "transparent",
          border: "none",
          borderRadius: 0,
          padding: "0 2px 24px",
          boxShadow: "none",
        }}
      >
        <div className="ct-admin-section-copy">

          <span
            className="ct-admin-section-eyebrow"
            style={{
              color: "#087F5B",
              fontWeight: 700,
            }}
          >
            RECOMMENDATION CONFIGURATION
          </span>

          <h1
            style={{
              color: "#003D32",
              fontWeight: 700,
            }}
          >
            Monthly emission limits
          </h1>

          <p
            style={{
              color: "#52636B",
            }}
          >
            Set controlled monthly thresholds that drive
            meaningful carbon alerts for users.
          </p>

        </div>

        {/* Existing actions kept unchanged */}
        <div className="ct-admin-section-heading-actions">

          <div className="ct-admin-section-stats">
            <div>
              <strong>
                {items.length}
              </strong>

              <span>
                Configured rules
              </span>
            </div>
          </div>

          <button
            type="button"
            className="m3-admin-create-btn"
            onClick={openAdd}
          >
            ＋ Add limit
          </button>

        </div>
      </header>

      {notice && (
        <div className="admin-alert admin-alert-success">
          {notice}
        </div>
      )}

      {error && !showForm && (
        <div className="admin-alert admin-alert-error">
          {error}
        </div>
      )}

      {/* =====================================================
          CONFIGURED THRESHOLDS
          UNCHANGED
          ===================================================== */}
      <section className="emission-limit-list-panel">

        <div className="emission-limit-list-head">

          <div>

            <span className="m3-admin-eyebrow">
              ACTIVE RULES
            </span>

            <h2>
              Configured thresholds
            </h2>

            <p>
              Review, edit or remove category and
              activity-level limits.
            </p>

          </div>

          <span className="m3-admin-count">
            {items.length} total
          </span>

        </div>

        {loading && (
          <p className="m3-muted">
            Loading limits…
          </p>
        )}

        {!loading &&
          !visible.length && (
            <div className="m3-empty-state">
              <span>✓</span>

              <b>
                No limits configured
              </b>

              <small>
                Add a category or activity threshold
                to start generating alerts.
              </small>
            </div>
          )}

        {!loading &&
          visible.length > 0 && (
            <div className="emission-limit-card-grid">

              {visible.map((item) => {
                const isActivity =
                  Boolean(
                    item.activityTypeId
                  );

                const id = item.id;

                return (
                  <article
                    className="emission-limit-card"
                    key={id}
                  >

                    <div className="emission-limit-card-top">

                      <div
                        className={`emission-limit-scope-icon ${
                          isActivity
                            ? "activity"
                            : "category"
                        }`}
                      >
                        {isActivity
                          ? "↗"
                          : "◎"}
                      </div>

                      <span className="m3-status published">
                        {item.active === false
                          ? "INACTIVE"
                          : "ACTIVE"}
                      </span>

                    </div>

                    <div className="emission-limit-card-body">

                      <span className="emission-limit-card-label">
                        {isActivity
                          ? "Activity type"
                          : "Category"}
                      </span>

                      <h3>
                        {item.activityName ||
                          item.categoryName ||
                          "Unnamed target"}
                      </h3>

                      {isActivity &&
                        item.categoryName && (
                          <p>
                            Category ·{" "}
                            {item.categoryName}
                          </p>
                        )}

                      <div className="emission-limit-value">

                        <strong>
                          {Number(
                            item.monthlyLimit
                          ).toFixed(2)}
                        </strong>

                        <span>
                          kg CO₂e / month
                        </span>

                      </div>

                    </div>

                    <div className="emission-limit-card-actions">

                      <button
                        type="button"
                        className="emission-limit-edit"
                        onClick={() =>
                          openEdit(item)
                        }
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="m3-danger-btn"
                        disabled={
                          busyId === id
                        }
                        onClick={() =>
                          remove(id)
                        }
                      >
                        {busyId === id
                          ? "Deleting…"
                          : "Delete"}
                      </button>

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        <Pagination
          page={safePage}
          pageCount={pageCount}
          onChange={setPage}
          label="limits"
          totalItems={items.length}
          alwaysShow
        />

      </section>

      {/* =====================================================
          ADD / EDIT WIZARD
          UNCHANGED
          ===================================================== */}
      {showForm && (
        <div
          className="admin-modal-backdrop"
          onClick={closeForm}
        >

          <div
            className="admin-modal admin-wizard-modal emission-limit-wizard"
            onClick={(e) =>
              e.stopPropagation()
            }
          >

            <div className="admin-wizard-heading">

              <span className="admin-wizard-kicker">
                EMISSION LIMIT SETUP
              </span>

              <h3>
                {editingId
                  ? "Edit emission limit"
                  : "Add emission limit"}
              </h3>

              <p>
                Follow the same controlled,
                step-by-step setup used across
                CarbonTrack master data.
              </p>

            </div>

            <div
              className="admin-wizard-progress"
              aria-label="Emission limit setup progress"
            >

              {[
                "Scope",
                "Target",
                "Threshold",
                "Review",
              ].map((label, index) => {

                const number = index + 1;

                return (
                  <div
                    key={label}
                    className="admin-wizard-progress-wrap"
                  >

                    <button
                      type="button"
                      className={`admin-wizard-progress-item emission-limit-step-button ${
                        step >= number
                          ? "active"
                          : ""
                      }`}
                      onClick={() =>
                        number < step
                          ? setStep(number)
                          : null
                      }
                    >

                      <div className="admin-wizard-step-circle">
                        {step > number
                          ? "✓"
                          : number}
                      </div>

                      <span>
                        {label}
                      </span>

                    </button>

                    {number < 4 && (
                      <div
                        className={`admin-wizard-step-line ${
                          step > number
                            ? "complete"
                            : ""
                        }`}
                      />
                    )}

                  </div>
                );
              })}

            </div>

            {error && (
              <div className="admin-alert admin-alert-error emission-limit-modal-error">
                {error}
              </div>
            )}

            <form onSubmit={save}>

              {/* STEP 1 */}
              {step === 1 && (
                <div className="admin-wizard-section">

                  <div className="admin-wizard-section-title">

                    <span>01</span>

                    <div>
                      <h4>
                        Choose the limit scope
                      </h4>

                      <p>
                        Decide whether the threshold
                        applies to an entire category
                        or one activity type.
                      </p>
                    </div>

                  </div>

                  <div className="limit-scope-options">

                    <button
                      type="button"
                      className={
                        form.scope === "category"
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        changeScope(
                          "category"
                        )
                      }
                    >
                      <span>◎</span>

                      <strong>
                        Category limit
                      </strong>

                      <small>
                        Track the combined monthly
                        emissions for a category.
                      </small>

                      {form.scope ===
                        "category" && (
                        <b>✓</b>
                      )}

                    </button>

                    <button
                      type="button"
                      className={
                        form.scope === "activity"
                          ? "selected"
                          : ""
                      }
                      onClick={() =>
                        changeScope(
                          "activity"
                        )
                      }
                    >
                      <span>↗</span>

                      <strong>
                        Activity limit
                      </strong>

                      <small>
                        Set a focused threshold for
                        one activity type.
                      </small>

                      {form.scope ===
                        "activity" && (
                        <b>✓</b>
                      )}

                    </button>

                  </div>

                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="admin-wizard-section">

                  <div className="admin-wizard-section-title">

                    <span>02</span>

                    <div>
                      <h4>
                        Select the target
                      </h4>

                      <p>
                        Only active master-data
                        records are offered for
                        new limits.
                      </p>
                    </div>

                  </div>

                  {form.scope ===
                  "category" ? (
                    <div className="emission-limit-target-grid">

                      {cats
                        .filter(
                          (c) =>
                            c.status !==
                            "INACTIVE"
                        )
                        .map((c) => {

                          const id =
                            c.categoryId ??
                            c.id;

                          const selected =
                            String(
                              form.categoryId
                            ) ===
                            String(id);

                          return (
                            <button
                              type="button"
                              key={id}
                              className={`emission-limit-target-card ${
                                selected
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                setForm(
                                  (
                                    current
                                  ) => ({
                                    ...current,
                                    categoryId:
                                      String(
                                        id
                                      ),
                                  })
                                )
                              }
                            >

                              <span>
                                {c.icon ||
                                  "🌿"}
                              </span>

                              <strong>
                                {c.categoryName}
                              </strong>

                              <small>
                                {c.categoryCode ||
                                  "Category"}
                              </small>

                              {selected && (
                                <b>✓</b>
                              )}

                            </button>
                          );
                        })}

                    </div>
                  ) : (
                    <div className="emission-limit-target-grid">

                      {types
                        .filter(
                          (t) =>
                            t.status !==
                            "INACTIVE"
                        )
                        .map((t) => {

                          const id =
                            t.activityTypeId ??
                            t.id;

                          const selected =
                            String(
                              form.activityTypeId
                            ) ===
                            String(id);

                          return (
                            <button
                              type="button"
                              key={id}
                              className={`emission-limit-target-card ${
                                selected
                                  ? "selected"
                                  : ""
                              }`}
                              onClick={() =>
                                setForm(
                                  (
                                    current
                                  ) => ({
                                    ...current,
                                    activityTypeId:
                                      String(
                                        id
                                      ),
                                  })
                                )
                              }
                            >

                              <span>
                                {t.icon ||
                                  "•"}
                              </span>

                              <strong>
                                {t.activityName}
                              </strong>

                              <small>
                                {t.categoryName ||
                                  "Activity type"}{" "}
                                · {t.unit}
                              </small>

                              {selected && (
                                <b>✓</b>
                              )}

                            </button>
                          );
                        })}

                    </div>
                  )}

                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="admin-wizard-section">

                  <div className="admin-wizard-section-title">

                    <span>03</span>

                    <div>
                      <h4>
                        Set the monthly threshold
                      </h4>

                      <p>
                        Enter the maximum monthly
                        carbon emissions allowed
                        before an alert is generated.
                      </p>
                    </div>

                  </div>

                  <div className="limit-threshold-field">

                    <label htmlFor="monthly-limit">
                      Monthly limit{" "}
                      <span>*</span>
                    </label>

                    <div>

                      <input
                        id="monthly-limit"
                        type="number"
                        min="0.01"
                        step="0.01"
                        value={
                          form.monthlyLimit
                        }
                        onChange={(e) =>
                          setForm(
                            (current) => ({
                              ...current,
                              monthlyLimit:
                                e.target.value,
                            })
                          )
                        }
                        placeholder="e.g. 80"
                        required
                      />

                      <span>
                        kg CO₂e
                      </span>

                    </div>

                    <small>
                      Use the same unit as the
                      carbon dashboard: kilograms
                      of CO₂ equivalent per month.
                    </small>

                  </div>

                  <label className="limit-active-toggle">

                    <input
                      type="checkbox"
                      checked={
                        form.active
                      }
                      onChange={(e) =>
                        setForm(
                          (current) => ({
                            ...current,
                            active:
                              e.target.checked,
                          })
                        )
                      }
                    />

                    <span>

                      <strong>
                        Rule active
                      </strong>

                      <small>
                        Active rules are used when
                        generating user alerts.
                      </small>

                    </span>

                  </label>

                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <div className="admin-wizard-section">

                  <div className="admin-wizard-section-title">

                    <span>04</span>

                    <div>
                      <h4>
                        Review &amp; save
                      </h4>

                      <p>
                        Confirm the rule before it
                        is written to the database.
                      </p>
                    </div>

                  </div>

                  <div className="limit-review-card">

                    <div>
                      <span>
                        Scope
                      </span>

                      <strong>
                        {form.scope ===
                        "category"
                          ? "Category"
                          : "Activity type"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Target
                      </span>

                      <strong>
                        {selectedTargetName ||
                          "Not selected"}
                      </strong>
                    </div>

                    <div>
                      <span>
                        Monthly limit
                      </span>

                      <strong>
                        {form.monthlyLimit ||
                          "0"}{" "}
                        kg CO₂e
                      </strong>
                    </div>

                    <div>
                      <span>
                        Status
                      </span>

                      <strong>
                        {form.active
                          ? "Active"
                          : "Inactive"}
                      </strong>
                    </div>

                  </div>

                </div>
              )}

              {/* WIZARD ACTIONS */}
              <div className="admin-modal-actions admin-wizard-actions">

                <button
                  type="button"
                  className="admin-btn-secondary"
                  onClick={
                    step === 1
                      ? closeForm
                      : () =>
                          nextStep(
                            step - 1
                          )
                  }
                >
                  {step === 1
                    ? "Cancel"
                    : "← Back"}
                </button>

                {step < 4 ? (
                  <button
                    type="button"
                    className="admin-btn-primary"
                    onClick={() =>
                      nextStep(
                        step + 1
                      )
                    }
                  >
                    Continue{" "}
                    <span>→</span>
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="admin-btn-primary"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving…"
                      : editingId
                      ? "Save changes"
                      : "Save emission limit"}
                  </button>
                )}

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default AdminEmissionLimits;