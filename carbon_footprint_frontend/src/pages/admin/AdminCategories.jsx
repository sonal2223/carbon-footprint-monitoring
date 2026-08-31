import { useCallback, useEffect, useMemo, useState } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
  getActivityTypes,
  createActivityType,
  updateActivityType,
  deleteActivityType,
} from "../../services/api";
import "./admin.css";
import AdminActionIcon from "../../components/AdminActionIcon";
import { getCategoryImage } from "../../utils/categoryImages.js";

const EMPTY_CATEGORY_FORM = {
  categoryCode: "",
  categoryName: "",
  description: "",
  icon: "🌿",
  colorCode: "#16a34a",
  imageUrl: "",
  displayOrder: 1,
  status: "ACTIVE",
  remarks: "",
};

const EMPTY_ACTIVITY_FORM = {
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

const CARDS_PER_PAGE = 6;

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [activityTypes, setActivityTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  // Search / filter / pagination
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [expanded, setExpanded] = useState(() => new Set());
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  // Category modal
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY_FORM);
  const [savingCategory, setSavingCategory] = useState(false);
  const [categoryStep, setCategoryStep] = useState(1);
  const [categoryMaxStep, setCategoryMaxStep] = useState(1);

  // Activity type modal
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [editingActivityId, setEditingActivityId] = useState(null);
  const [activityForm, setActivityForm] = useState(EMPTY_ACTIVITY_FORM);
  const [savingActivity, setSavingActivity] = useState(false);
  const [activityStep, setActivityStep] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [cats, types] = await Promise.all([
        getCategories(),
        getActivityTypes(),
      ]);
      setCategories(cats || []);
      setActivityTypes(types || []);
    } catch (err) {
      setError(err.message || "Could not load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const activitiesFor = (categoryId) =>
    activityTypes.filter((a) => String(a.categoryId ?? "") === String(categoryId ?? ""));

  // =========================================================
  // SEARCH + FILTER
  // =========================================================

  const filteredCategories = useMemo(() => {
    const term = search.trim().toLowerCase();

    return categories.filter((c) => {
      if (statusFilter !== "ALL" && (c.status || "").toUpperCase() !== statusFilter) {
        return false;
      }
      if (!term) return true;

      const matchesCategory =
        (c.categoryName || "").toLowerCase().includes(term) ||
        (c.categoryCode || "").toLowerCase().includes(term);

      const matchesActivity = activitiesFor(c.categoryId ?? c.id).some(
        (a) =>
          (a.activityName || "").toLowerCase().includes(term) ||
          (a.activityCode || "").toLowerCase().includes(term)
      );

      return matchesCategory || matchesActivity;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories, activityTypes, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / CARDS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedCategories = filteredCategories.slice(
    (safePage - 1) * CARDS_PER_PAGE,
    safePage * CARDS_PER_PAGE
  );

  const maxActivityCount = Math.max(1, ...categories.map((c) => activitiesFor(c.categoryId ?? c.id).length));

  const openCategoryDetails = (id) => {
    setSelectedCategoryId(id);
    setExpanded(new Set([id]));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const closeCategoryDetails = () => {
    setSelectedCategoryId(null);
    setExpanded(new Set());
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectedCategory = categories.find(
    (c) => String(c.categoryId ?? c.id) === String(selectedCategoryId)
  );

  // =========================================================
  // CATEGORY CRUD
  // =========================================================

  const openAddCategory = () => {
    // IMPORTANT: clicking "Add category" only opens a draft wizard.
    // Nothing is sent to the API until the final Step 3 Save button.
    setEditingCategoryId(null);
    setCategoryForm({ ...EMPTY_CATEGORY_FORM });
    setCategoryStep(1);
    setCategoryMaxStep(1);
    setError("");
    setNotice("");
    setShowCategoryForm(true);
  };

  const openEditCategory = (category) => {
    setEditingCategoryId(category.categoryId ?? category.id);
    setCategoryForm({
      categoryCode: category.categoryCode || "",
      categoryName: category.categoryName || "",
      description: category.description || "",
      icon: category.icon || "🌿",
      colorCode: category.colorCode || "#16a34a",
      imageUrl: category.imageUrl || "",
      displayOrder: category.displayOrder ?? 1,
      status: category.status || "ACTIVE",
      remarks: category.remarks || "",
    });
    setCategoryStep(1);
    setCategoryMaxStep(3);
    setShowCategoryForm(true);
  };

  const closeCategoryForm = () => {
    setShowCategoryForm(false);
    setEditingCategoryId(null);
    setCategoryStep(1);
    setCategoryMaxStep(1);
  };

  const handleCategoryChange = (field) => (e) => {
    setCategoryForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const goCategoryStep = (next) => {
    setError("");
    setNotice("");
    const target = Math.min(3, Math.max(1, next));

    // A new category must move through the wizard in order.
    // The progress buttons never create a record; they only change the
    // local draft step. The API is called exclusively by Step 3 Save.
    if (target > categoryStep) {
      if (!categoryForm.categoryName.trim()) {
        setError("Category name is mandatory before continuing.");
        return;
      }
      if (!categoryForm.description.trim()) {
        setError("Description is mandatory before continuing.");
        return;
      }

      if (categoryStep === 2 && target === 3) {
        // Step 2 has now been completed. Unlock Step 3.
        setCategoryMaxStep(3);
      } else if (categoryStep === 1 && target === 2) {
        // Step 2 is now open; Step 3 remains locked until Step 2 is
        // explicitly completed with the Continue button.
        setCategoryMaxStep(2);
      }
    }

    setCategoryStep(target);
  };

  const goActivityStep = (next) => {
    setError("");
    setNotice("");
    const target = Math.max(1, Math.min(3, next));

    // New records move forward only after the current step is complete.
    // These checks are local only; no API call happens here.
    if (target > activityStep) {
      if (activityStep === 1 && !activityForm.categoryId) {
        setError("Please select a category before continuing.");
        return;
      }

      if (activityStep === 2) {
        if (!activityForm.activityName.trim()) {
          setError("Activity name is mandatory before continuing.");
          return;
        }
        if (!activityForm.unit.trim()) {
          setError("Unit is mandatory before continuing.");
          return;
        }
      }
    }

    setActivityStep(target);
  };

  const handleCategorySave = async () => {

    // HARD GUARD: even the explicit save handler can persist only on Step 3.
    if (categoryStep !== 3) return;

    if (!categoryForm.categoryName.trim()) {
      setError("Category name cannot be empty.");
      return;
    }
    if (!categoryForm.description.trim()) {
      setError("Description is mandatory.");
      return;
    }
    if (categoryForm.displayOrder === "" || Number(categoryForm.displayOrder) < 1) {
      setError("Display order is required and must be at least 1.");
      return;
    }
    if (!categoryForm.status) {
      setError("Status is required.");
      return;
    }
    setSavingCategory(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        categoryCode: categoryForm.categoryCode.trim() || null,
        categoryName: categoryForm.categoryName.trim(),
        description: categoryForm.description.trim(),
        icon: categoryForm.icon?.trim() || null,
        colorCode: categoryForm.colorCode?.trim() || null,
        imageUrl: categoryForm.imageUrl?.trim() || null,
        displayOrder: categoryForm.displayOrder === "" ? null : Number(categoryForm.displayOrder),
        status: categoryForm.status,
        remarks: categoryForm.remarks?.trim() || null,
      };
      const saved = editingCategoryId
        ? await updateCategory(editingCategoryId, payload)
        : await createCategory(payload);
      // Replace the edited row immediately with the server response, then
      // perform a fresh read so the screen always matches the database.
      const savedId = saved?.categoryId ?? editingCategoryId;
      if (saved && savedId != null) {
        setCategories((current) => current.map((item) =>
          String(item.categoryId ?? item.id) === String(savedId) ? saved : item
        ));
      }
      await load();
      setNotice(editingCategoryId ? "Category updated successfully." : "Category created successfully.");
      closeCategoryForm();
    } catch (err) {
      setError(err.message || "Could not save category.");
    } finally {
      setSavingCategory(false);
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm("Delete this category? Its activity types will be affected.")) return;
    setBusyId(id);
    setError("");
    try {
      await deleteCategory(id);
      setNotice("Category deleted.");
      load();
    } catch (err) {
      setError(err.message || "Could not delete category.");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleCategoryStatus = async (id) => {
    setBusyId(id);
    setError("");
    try {
      await toggleCategoryStatus(id);
      load();
    } catch (err) {
      setError(err.message || "Could not update status.");
    } finally {
      setBusyId(null);
    }
  };

  // =========================================================
  // ACTIVITY TYPE CRUD (scoped from within a category card)
  // =========================================================

  const openAddActivity = (categoryId) => {
    // IMPORTANT: clicking "+ Activity" only opens a draft wizard.
    // Nothing is sent to the API until the final Step 3 Save button.
    setEditingActivityId(null);
    setActivityForm({ ...EMPTY_ACTIVITY_FORM, categoryId });
    setActivityStep(1);
    setError("");
    setNotice("");
    setShowActivityForm(true);
  };

  const openEditActivity = (item) => {
    setEditingActivityId(item.activityTypeId ?? item.id);
    setActivityForm({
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
    setShowActivityForm(true);
  };

  const closeActivityForm = () => {
    setShowActivityForm(false);
    setEditingActivityId(null);
    setActivityStep(1);
  };

  const handleActivityChange = (field) => (e) => {
    setActivityForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleActivitySubmit = async (event) => {
    event.preventDefault();

    // Step 1 and Step 2 are draft-only. Never call the API until the
    // administrator has reached Step 3 and clicks the final Save button.
    if (activityStep !== 3) {
      return;
    }

    if (!activityForm.categoryId) {
      setError("Please pick a category card first.");
      return;
    }
    if (!activityForm.activityName.trim()) {
      setError("Activity name is mandatory.");
      return;
    }
    if (!activityForm.unit.trim()) {
      setError("Unit is mandatory.");
      return;
    }
    if (activityForm.minQuantity === "" || Number(activityForm.minQuantity) < 0) {
      setError("Min quantity is required and cannot be negative.");
      return;
    }
    if (activityForm.maxQuantity === "" || Number(activityForm.maxQuantity) < 0) {
      setError("Max quantity is required and cannot be negative.");
      return;
    }
    if (Number(activityForm.maxQuantity) < Number(activityForm.minQuantity)) {
      setError("Max quantity must be greater than or equal to min quantity.");
      return;
    }
    if (activityForm.defaultQuantity === "" || Number(activityForm.defaultQuantity) < 0) {
      setError("Default quantity is required and cannot be negative.");
      return;
    }
    if (Number(activityForm.defaultQuantity) < Number(activityForm.minQuantity) || Number(activityForm.defaultQuantity) > Number(activityForm.maxQuantity)) {
      setError("Default quantity must be between min and max quantity.");
      return;
    }
    if (activityForm.displayOrder === "" || Number(activityForm.displayOrder) < 1) {
      setError("Display order is required and must be at least 1.");
      return;
    }
    if (!activityForm.status) {
      setError("Status is required.");
      return;
    }
    setSavingActivity(true);
    setError("");
    setNotice("");
    try {
      const payload = {
        categoryId: Number(activityForm.categoryId),
        activityCode: activityForm.activityCode?.trim() || null,
        activityName: activityForm.activityName.trim(),
        description: activityForm.description?.trim() || null,
        unit: activityForm.unit.trim(),
        minQuantity: activityForm.minQuantity === "" ? null : Number(activityForm.minQuantity),
        maxQuantity: activityForm.maxQuantity === "" ? null : Number(activityForm.maxQuantity),
        defaultQuantity: activityForm.defaultQuantity === "" ? null : Number(activityForm.defaultQuantity),
        displayOrder: activityForm.displayOrder === "" ? null : Number(activityForm.displayOrder),
        icon: activityForm.icon?.trim() || null,
        status: activityForm.status,
        remarks: activityForm.remarks?.trim() || null,
      };
      const saved = editingActivityId
        ? await updateActivityType(editingActivityId, payload)
        : await createActivityType(payload);
      const savedId = saved?.activityTypeId ?? editingActivityId;
      if (saved && savedId != null) {
        setActivityTypes((current) => current.map((item) =>
          String(item.activityTypeId ?? item.id) === String(savedId) ? saved : item
        ));
      }
      await load();
      setNotice(editingActivityId ? "Activity type updated successfully." : "Activity type created successfully.");
      closeActivityForm();
    } catch (err) {
      setError(err.message || "Could not save activity type.");
    } finally {
      setSavingActivity(false);
    }
  };

  const preventEarlyWizardSubmit = (event, currentStep) => {
    // Pressing Enter inside Step 1/2 must never create a record.
    // Creation/update is allowed only from Step 3.
    if (event.key === "Enter" && currentStep < 3) {
      event.preventDefault();
    }
  };

  const handleDeleteActivity = async (id) => {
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
      <header className="ct-admin-section-heading ct-admin-master-heading">
        <div className="ct-admin-section-copy">
          <span className="ct-admin-section-eyebrow">ACTIVITY REGISTRY</span>
          <h1>Categories &amp; activity types</h1>
          <p>Browse emission categories and the activity types logged under each one.</p>
        </div>
        <div className="ct-admin-section-stats" aria-label="Master data totals">
          <div><strong>{categories.length}</strong><span>Categories</span></div>
          <div><strong>{activityTypes.length}</strong><span>Activity types</span></div>
        </div>
      </header>

      {notice && <div className="admin-alert admin-alert-success">{notice}</div>}
      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      {!selectedCategory && <div className="admin-toolbar">
        <div className="admin-search-box admin-search-box-wide">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Search categories or activity types…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="admin-toolbar-right">
          <div className="admin-filter-dropdown">
            <button
              type="button"
              className="admin-btn-secondary"
              onClick={() => setShowFilters((v) => !v)}
            >
              ▤ Filters
            </button>
            {showFilters && (
              <div className="admin-filter-panel">
                {["ALL", "ACTIVE", "INACTIVE"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={"admin-filter-option" + (statusFilter === s ? " active" : "")}
                    onClick={() => {
                      setStatusFilter(s);
                      setShowFilters(false);
                    }}
                  >
                    {s === "ALL" ? "All statuses" : s.charAt(0) + s.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="admin-btn-primary" onClick={openAddCategory}>
            + Add category
          </button>
        </div>
      </div>}

      {selectedCategory && (
        <div className="admin-category-detail-header">
          <button type="button" className="admin-btn-secondary" onClick={closeCategoryDetails}>
            ← Back to categories
          </button>
          <div>
            <span className="admin-eyebrow">Category details</span>
            <h2>{selectedCategory.categoryName}</h2>
            <p>Manage only the activities belonging to this category.</p>
          </div>
        </div>
      )}

      {loading && <p className="admin-loading">Loading categories…</p>}
      {!loading && filteredCategories.length === 0 && (
        <p className="admin-empty">No categories match your search.</p>
      )}

      <div className="admin-category-list">
        {!loading &&
          (selectedCategory ? [selectedCategory] : pagedCategories).map((c) => {
            const id = c.categoryId ?? c.id;
            const items = activitiesFor(id);
            const isOpen = selectedCategoryId === id || expanded.has(id);
            return (
              <div className={`admin-category-card${isOpen ? " is-expanded" : ""}`} key={id}>
                <div className="admin-category-image-wrap" onClick={() => openCategoryDetails(id)} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") openCategoryDetails(id); }} aria-expanded={isOpen}>
                  <img
                    className="admin-category-image"
                    src={getCategoryImage(c)}
                    alt={`${c.categoryName || "Category"} sustainability`}
                    loading="lazy"
                  />
                  <div className="admin-category-image-overlay" />
                  <div className="admin-category-image-top">
                    <span className="admin-category-image-badge">
                      {c.status === "ACTIVE" ? "Active" : "Inactive"}
                    </span>
                    <span className={"admin-chevron image-chevron" + (isOpen ? " open" : "")}>▸</span>
                  </div>
                  <div className="admin-category-image-caption">
                    <span
                      className="admin-category-image-icon"
                      style={{ background: (c.colorCode || "#16a34a") + "dd" }}
                    >
                      {c.icon || "🌿"}
                    </span>
                    <div>
                      <h3>{c.categoryName}</h3>
                      {c.categoryCode && <span>{c.categoryCode}</span>}
                    </div>
                  </div>
                </div>

                <div className="admin-category-card-content">
                  <div className="admin-category-card-title">
                    <p>{c.description}</p>
                  </div>

                  <div className="admin-category-card-footer">
                    <div className="admin-activities-progress">
                      <div className="admin-activities-progress-label">
                        <span>Activity types</span>
                        <strong>{items.length}</strong>
                      </div>
                      <div className="admin-activities-progress-track" aria-label={`${items.length} activities`}>
                        <span style={{ width: `${Math.min(100, (items.length / maxActivityCount) * 100)}%` }} />
                      </div>
                    </div>

                    <div className="admin-category-card-actions" onClick={(e) => e.stopPropagation()}>
                      <AdminActionIcon
                        type="edit"
                        label={`Edit ${c.categoryName || "category"}`}
                        onClick={() => openEditCategory(c)}
                      />
                      <AdminActionIcon
                        type="power"
                        label={c.status === "ACTIVE" ? "Deactivate category" : "Activate category"}
                        disabled={busyId === id}
                        onClick={() => handleToggleCategoryStatus(id)}
                      />
                      <AdminActionIcon
                        type="delete"
                        label={`Delete ${c.categoryName || "category"}`}
                        disabled={busyId === id}
                        onClick={() => handleDeleteCategory(id)}
                      />
                      <button
                        className="admin-btn admin-btn-primary-sm"
                        onClick={() => openAddActivity(id)}
                        title="Add activity"
                      >
                        + Activity
                      </button>
                    </div>
                  </div>
                </div>

                {isOpen && (
                  <div className="admin-category-card-body">
                    {items.length === 0 && (
                      <p className="admin-empty">No activity types yet in this category.</p>
                    )}
                    {items.length > 0 && (
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Activity</th>
                            <th>Code</th>
                            <th>Unit</th>
                            <th>Status</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {items.map((a) => {
                            const aid = a.activityTypeId ?? a.id;
                            return (
                              <tr key={aid}>
                                <td>{a.icon || "🚗"} {a.activityName}</td>
                                <td>
                                  {a.activityCode && (
                                    <span className="admin-code-chip">{a.activityCode}</span>
                                  )}
                                </td>
                                <td>{a.unit}</td>
                                <td>
                                  <span className={"admin-badge " + (a.status || "").toLowerCase()}>
                                    {a.status}
                                  </span>
                                </td>
                                <td className="admin-table-actions">
                                  <AdminActionIcon
                                    type="edit"
                                    label={`Edit ${a.activityName || "activity type"}`}
                                    onClick={() => openEditActivity(a)}
                                  />
                                  <AdminActionIcon
                                    type="delete"
                                    label={`Delete ${a.activityName || "activity type"}`}
                                    disabled={busyId === aid}
                                    onClick={() => handleDeleteActivity(aid)}
                                  />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                )}
              </div>
            );
          })}
      </div>

      {!loading && !selectedCategory && filteredCategories.length > 0 && (
        <div className="admin-pagination">
          <span className="admin-pagination-info">
            Showing {(safePage - 1) * CARDS_PER_PAGE + 1}–
            {Math.min(safePage * CARDS_PER_PAGE, filteredCategories.length)} of{" "}
            {filteredCategories.length}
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

      {/* CATEGORY MODAL */}
      {showCategoryForm && (
        <div className="admin-modal-backdrop" onClick={closeCategoryForm}>
          <div className="admin-modal admin-wizard-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-wizard-heading">
              <div><span className="admin-wizard-kicker">CATEGORY SETUP</span><h3>{editingCategoryId ? "Edit category" : "Add category"}</h3><p>Complete the category setup in three simple steps.</p></div>
            </div>
            <div className="admin-wizard-progress">
              {["Basic information", "Branding", "Configuration"].map((label, index) => {
                const number = index + 1;
                // For a new category, Step 3 is unlocked as soon as Step 2
                // has been completed. Editing always allows navigation to all steps.
                const canOpen = Boolean(editingCategoryId) || number <= categoryMaxStep;
                return (
                  <div key={label} className="admin-wizard-progress-wrap">
                    <button
                      type="button"
                      className={`admin-wizard-progress-item ${categoryStep >= number ? "active" : ""}`}
                      onClick={() => canOpen && goCategoryStep(number)}
                      disabled={!canOpen}
                      aria-label={`Go to ${label}`}
                    >
                      <div className="admin-wizard-step-circle">{categoryStep > number ? "✓" : number}</div>
                      <span>{label}</span>
                    </button>
                    {number < 3 && <div className={`admin-wizard-step-line ${categoryStep > number ? "complete" : ""}`} />}
                  </div>
                );
              })}
            </div>

            <div onKeyDown={(event) => preventEarlyWizardSubmit(event, categoryStep)}>
              {categoryStep === 1 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title"><span>01</span><div><h4>Basic information</h4><p>Define the category identity used throughout CarbonTrack.</p></div></div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Category name *</label><input value={categoryForm.categoryName} onChange={handleCategoryChange("categoryName")} required placeholder="e.g. Transport" /></div>
                    <div className="admin-form-group"><label>Category code</label><input value={categoryForm.categoryCode} onChange={handleCategoryChange("categoryCode")} placeholder="e.g. TRANSPORT" /></div>
                  </div>
                  <div className="admin-form-group"><label>Description *</label><textarea value={categoryForm.description} onChange={handleCategoryChange("description")} required placeholder="Describe the emissions covered by this category." /></div>
                </div>
              )}

              {categoryStep === 2 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title"><span>02</span><div><h4>Branding &amp; visual identity</h4><p>Set the icon, theme color and category image URL.</p></div></div>
                  <div className="admin-category-form-image admin-category-form-image-wizard">
                    <div><span className="admin-category-form-kicker">Category image URL</span><strong>Use your own image</strong><small>Paste a direct image URL from an image host. The preview updates automatically.</small></div>
                    <img src={categoryForm.imageUrl?.trim() || getCategoryImage({ categoryName: categoryForm.categoryName, categoryCode: categoryForm.categoryCode })} alt="Category preview" onError={(e) => { e.currentTarget.src = getCategoryImage({ categoryName: categoryForm.categoryName, categoryCode: categoryForm.categoryCode }); }} />
                  </div>
                  <div className="admin-form-group">
                    <label>Image URL</label>
                    <input value={categoryForm.imageUrl} onChange={handleCategoryChange("imageUrl")} placeholder="https://example.com/category-image.jpg" type="url" />
                    <small className="admin-form-help">Use a direct image URL. Leave empty to use the default category image.</small>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Icon (emoji)</label><input value={categoryForm.icon} onChange={handleCategoryChange("icon")} placeholder="🌿" /></div>
                    <div className="admin-form-group"><label>Theme color</label><input type="color" value={categoryForm.colorCode} onChange={handleCategoryChange("colorCode")} /></div>
                  </div>
                </div>
              )}

              {categoryStep === 3 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-step3-heading"><span>STEP 3</span><strong>Configuration details</strong><small>Complete these fields before the category can be saved.</small></div>

                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Display order *</label><input type="number" min="1" value={categoryForm.displayOrder} onChange={handleCategoryChange("displayOrder")} /></div>
                    <div className="admin-form-group"><label>Status *</label><select value={categoryForm.status} onChange={handleCategoryChange("status")}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
                  </div>
                  <div className="admin-form-group"><label>Remarks</label><input value={categoryForm.remarks} onChange={handleCategoryChange("remarks")} placeholder="Optional internal remarks" /></div>

                  <div className="admin-wizard-review admin-wizard-review-complete">
                    <span>READY TO SAVE</span>
                    <strong>{categoryForm.categoryName || "Category"}</strong>
                    <small>{categoryForm.categoryCode || "No code"} · Order {categoryForm.displayOrder || "—"} · {categoryForm.status} · {categoryForm.remarks || "No remarks"}</small>
                  </div>
                </div>
              )}

              <div className="admin-modal-actions admin-wizard-actions">
                <button type="button" className="admin-btn-secondary" onClick={categoryStep === 1 ? closeCategoryForm : () => goCategoryStep(categoryStep - 1)}>{categoryStep === 1 ? "Cancel" : "← Back"}</button>
                {categoryStep < 3 ? (
                  <button type="button" className="admin-btn-primary" onClick={() => goCategoryStep(categoryStep + 1)}>
                    Continue <span>→</span>
                  </button>
                ) : (
                  <button type="button" className="admin-btn-primary" onClick={handleCategorySave} disabled={savingCategory}>
                    {savingCategory ? "Saving…" : (editingCategoryId ? "Save changes" : "Save category")}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ACTIVITY TYPE MODAL — registration-style wizard */}
      {showActivityForm && (
        <div className="admin-modal-backdrop" onClick={closeActivityForm}>
          <div className="admin-modal admin-wizard-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-wizard-heading"><div><span className="admin-wizard-kicker">ACTIVITY TYPE SETUP</span><h3>{editingActivityId ? "Edit activity type" : "Add activity type"}</h3><p>Complete the activity configuration in three simple steps.</p></div></div>
            <div className="admin-wizard-progress">
              {["Category", "Activity details", "Limits & status"].map((label, index) => {
                const number = index + 1;
                const canOpen = number <= activityStep || editingActivityId;
                return (
                  <div key={label} className="admin-wizard-progress-wrap">
                    <button
                      type="button"
                      className={`admin-wizard-progress-item ${activityStep >= number ? "active" : ""}`}
                      onClick={() => canOpen && goActivityStep(number)}
                      disabled={!canOpen}
                      aria-label={`Go to ${label}`}
                    >
                      <div className="admin-wizard-step-circle">{activityStep > number ? "✓" : number}</div><span>{label}</span>
                    </button>
                    {number < 3 && <div className={`admin-wizard-step-line ${activityStep > number ? "complete" : ""}`} />}
                  </div>
                );
              })}
            </div>
            <form noValidate onSubmit={handleActivitySubmit} onKeyDown={(event) => preventEarlyWizardSubmit(event, activityStep)}>
              {activityStep === 1 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title"><span>01</span><div><h4>Select category</h4><p>Choose the category this activity belongs to.</p></div></div>
                  <div className="admin-category-picker admin-category-picker-wizard" role="radiogroup" aria-label="Select category">
                    {categories.filter((c) => c.status !== "INACTIVE").map((c) => {
                      const cid = c.categoryId ?? c.id;
                      const selected = String(activityForm.categoryId) === String(cid);
                      return (
                        <button type="button" key={cid} className={`admin-category-pick-card admin-category-pick-card-wizard${selected ? " selected" : ""}`} onClick={() => setActivityForm((prev) => ({ ...prev, categoryId: cid }))}>
                          <span className="admin-category-pick-image"><img src={getCategoryImage(c)} alt="" /><span style={{ background: `${c.colorCode || "#16a34a"}44` }} /></span>
                          <span>{c.categoryName}</span>{selected && <b className="admin-picker-check">✓</b>}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {activityStep === 2 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-section-title"><span>02</span><div><h4>Activity details</h4><p>Define the activity name, code, unit and description.</p></div></div>
                  <div className="admin-form-row"><div className="admin-form-group"><label>Activity name *</label><input value={activityForm.activityName} onChange={handleActivityChange("activityName")} required placeholder="e.g. Car Travel" /></div><div className="admin-form-group"><label>Activity code</label><input value={activityForm.activityCode} onChange={handleActivityChange("activityCode")} placeholder="e.g. CAR" /></div></div>
                  <div className="admin-form-group"><label>Description</label><textarea value={activityForm.description} onChange={handleActivityChange("description")} placeholder="Describe this activity." /></div>
                  <div className="admin-form-row"><div className="admin-form-group"><label>Unit *</label><input value={activityForm.unit} onChange={handleActivityChange("unit")} placeholder="e.g. km, kWh, kg" required /></div><div className="admin-form-group"><label>Icon (emoji)</label><input value={activityForm.icon} onChange={handleActivityChange("icon")} /></div></div>
                </div>
              )}

              {activityStep === 3 && (
                <div className="admin-wizard-section">
                  <div className="admin-wizard-step3-heading"><span>STEP 3</span><strong>Limits &amp; status</strong><small>Complete all Step 3 fields before saving the activity type.</small></div>

                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Min quantity *</label><input type="number" min="0" value={activityForm.minQuantity} onChange={handleActivityChange("minQuantity")} /></div>
                    <div className="admin-form-group"><label>Max quantity *</label><input type="number" min="0" value={activityForm.maxQuantity} onChange={handleActivityChange("maxQuantity")} /></div>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Default quantity *</label><input type="number" min="0" value={activityForm.defaultQuantity} onChange={handleActivityChange("defaultQuantity")} /></div>
                    <div className="admin-form-group"><label>Display order *</label><input type="number" min="1" value={activityForm.displayOrder} onChange={handleActivityChange("displayOrder")} /></div>
                  </div>
                  <div className="admin-form-row">
                    <div className="admin-form-group"><label>Status *</label><select value={activityForm.status} onChange={handleActivityChange("status")}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
                    <div className="admin-form-group"><label>Icon preview</label><div className="admin-wizard-icon-preview">{activityForm.icon || "•"}<span>{activityForm.activityName || "Activity type"}</span></div></div>
                  </div>
                  <div className="admin-form-group"><label>Remarks</label><input value={activityForm.remarks} onChange={handleActivityChange("remarks")} placeholder="Optional internal remarks" /></div>

                  <div className="admin-wizard-review admin-wizard-review-complete">
                    <span>READY TO SAVE</span>
                    <strong>{activityForm.activityName || "Activity type"}</strong>
                    <small>{categories.find((c) => String(c.categoryId ?? c.id) === String(activityForm.categoryId))?.categoryName || "Category not selected"} · {activityForm.unit || "unit not set"} · Min {activityForm.minQuantity} · Max {activityForm.maxQuantity || "—"} · Default {activityForm.defaultQuantity || "—"} · Order {activityForm.displayOrder || "—"} · {activityForm.status}</small>
                  </div>
                </div>
              )}

              <div className="admin-modal-actions admin-wizard-actions">
                <button type="button" className="admin-btn-secondary" onClick={activityStep === 1 ? closeActivityForm : () => goActivityStep(activityStep - 1)}>{activityStep === 1 ? "Cancel" : "← Back"}</button>
                {activityStep < 3 ? <button type="button" className="admin-btn-primary" onClick={() => goActivityStep(activityStep + 1)}>Continue <span>→</span></button> : <button type="submit" className="admin-btn-primary" disabled={savingActivity}>{savingActivity ? "Saving…" : (editingActivityId ? "Save changes" : "Save activity type")}</button>}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminCategories;
