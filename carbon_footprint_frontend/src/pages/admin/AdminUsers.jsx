import { useCallback, useEffect, useMemo, useState } from "react";

import API_BASE_URL, {
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
  approveUser,
  rejectUser,
  regenerateTemporaryPassword,
} from "../../services/api";

import "./admin.css";
import PageHero from "../../components/PageHero";

const STATUS_FILTERS = [
  { value: "ALL", label: "All" },
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
];

const TITLES = {
  ALL: "All users",
  PENDING: "Pending requests",
  APPROVED: "Approved users",
  REJECTED: "Rejected users",
};

const PAGE_SIZE = 8;

function AdminUsers() {
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [notice, setNotice] = useState("");

  const [actingId, setActingId] = useState(null);

  // View modal
  const [selectedUser, setSelectedUser] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);

  // Edit modal
  const [editingUser, setEditingUser] = useState(null);

  // =========================================================
  // LOAD USERS
  // =========================================================

  const load = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getUsers(statusFilter);

      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.message || "Could not load users."
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  // Reset to page 1 whenever the filter or search changes
  useEffect(() => {
    setPage(1);
  }, [statusFilter, search]);

  // =========================================================
  // SEARCH + PAGINATION (client-side)
  // =========================================================

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;

    return users.filter((u) => {
      const fullName = `${u.firstName || ""} ${u.middleName || ""} ${u.lastName || ""}`
        .toLowerCase()
        .trim();
      const email = (u.email || "").toLowerCase();
      const username = (u.username || "").toLowerCase();
      const id = String(u.id ?? "").toLowerCase();

      return (
        fullName.includes(term) ||
        email.includes(term) ||
        username.includes(term) ||
        id.includes(term)
      );
    });
  }, [users, search]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedUsers = filteredUsers.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  // =========================================================
  // APPROVE USER
  // =========================================================

  const handleApprove = async (id) => {
    setActingId(id);
    setNotice("");
    setError("");

    try {
      await approveUser(id);

      setNotice(
        "User approved successfully. A username and temporary password were generated and sent to their registered email."
      );

      await load();
    } catch (err) {
      setError(
        err.message || "Could not approve user."
      );
    } finally {
      setActingId(null);
    }
  };

  // =========================================================
  // REGENERATE + RESEND TEMPORARY CREDENTIALS
  // =========================================================

  const handleRegenerateCredentials = async (id) => {
    const confirmed = window.confirm(
      "Generate a new temporary password and send the username + password to the user's registered email?"
    );

    if (!confirmed) return;

    setActingId(id);
    setNotice("");
    setError("");

    try {
      const response = await regenerateTemporaryPassword(id);
      setNotice(
        response?.message ||
          "New temporary credentials have been generated and sent to the user's registered email."
      );
      await load();
    } catch (err) {
      setError(err.message || "Could not regenerate temporary credentials.");
    } finally {
      setActingId(null);
    }
  };

  // =========================================================
  // REJECT USER
  // =========================================================

  const handleReject = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to reject this user?"
    );

    if (!confirmed) {
      return;
    }

    setActingId(id);
    setNotice("");
    setError("");

    try {
      await rejectUser(id);

      setNotice(
        "User rejected successfully."
      );

      await load();
    } catch (err) {
      setError(
        err.message || "Could not reject user."
      );
    } finally {
      setActingId(null);
    }
  };

  // =========================================================
  // VIEW USER
  // =========================================================

  const handleView = async (id) => {
    setViewLoading(true);
    setError("");
    setNotice("");

    try {
      const user = await getUserById(id);

      setSelectedUser(user);
    } catch (err) {
      setError(
        err.message || "Could not load user details."
      );
    } finally {
      setViewLoading(false);
    }
  };

  // =========================================================
  // CLOSE VIEW MODAL
  // =========================================================

  const closeViewModal = () => {
    setSelectedUser(null);
  };

  // =========================================================
  // OPEN EDIT MODAL
  // =========================================================

  const handleEdit = async (id) => {
    setViewLoading(true);
    setError("");
    setNotice("");

    try {
      const user = await getUserById(id);

      setEditingUser({
        ...user,
      });
    } catch (err) {
      setError(
        err.message || "Could not load user for editing."
      );
    } finally {
      setViewLoading(false);
    }
  };

  // =========================================================
  // CLOSE EDIT MODAL
  // =========================================================

  const closeEditModal = () => {
    setEditingUser(null);
  };

  // =========================================================
  // EDIT INPUT CHANGE
  // =========================================================

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditingUser((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================================================
  // EDIT ADDRESS CHANGE
  // =========================================================

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setEditingUser((previous) => ({
      ...previous,

      address: {
        ...(previous.address || {}),
        [name]: value,
      },
    }));
  };

  // =========================================================
  // UPDATE USER
  // =========================================================

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingUser) {
      return;
    }

    setActingId(editingUser.id);
    setError("");
    setNotice("");

    try {
      const payload = {
        firstName: editingUser.firstName,
        middleName: editingUser.middleName,
        lastName: editingUser.lastName,
        age: editingUser.age,
        gender: editingUser.gender,
        dateOfBirth: editingUser.dateOfBirth,
        mobileNumber: editingUser.mobileNumber,
        alternateContactNumber:
          editingUser.alternateContactNumber,
        email: editingUser.email,

        address: editingUser.address,
      };

      await updateUser(
        editingUser.id,
        payload
      );

      setNotice(
        "User details updated successfully."
      );

      setEditingUser(null);

      await load();
    } catch (err) {
      setError(
        err.message || "Could not update user."
      );
    } finally {
      setActingId(null);
    }
  };

  // =========================================================
  // DELETE USER
  // =========================================================

  const handleDelete = async (id) => {
    const user = users.find(
      (item) => item.id === id
    );

    const userName = user
      ? `${user.firstName || ""} ${user.lastName || ""
        }`.trim()
      : "this user";

    const confirmed = window.confirm(
      `Are you sure you want to delete ${userName}?\n\nThis action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    setActingId(id);
    setError("");
    setNotice("");

    try {
      await deleteUser(id);

      setNotice(
        "User deleted successfully."
      );

      await load();
    } catch (err) {
      setError(
        err.message || "Could not delete user."
      );
    } finally {
      setActingId(null);
    }
  };

  // =========================================================
  // RENDER
  // =========================================================

  return (
    <div>

      <PageHero
        eyebrow="USER MANAGEMENT"
        title={TITLES[statusFilter] || "Users"}
        description="Review, approve and maintain CarbonTrack member accounts from one workspace."
        icon="users"
        badge="USERS"
      />

      {/* SEARCH + STATUS FILTER TOOLBAR */}
      <div className="admin-toolbar">
        <div className="admin-search-box">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, email or ID…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="admin-filter-pills">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              className={
                "admin-filter-pill" +
                (statusFilter === f.value ? " active" : "")
              }
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* SUCCESS MESSAGE */}
      {notice && (
        <div className="admin-alert admin-alert-success">
          {notice}
        </div>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <div className="admin-alert admin-alert-error">
          {error}
        </div>
      )}

      {/* LOADING DETAILS */}
      {viewLoading && (
        <div className="admin-alert admin-alert-info">
          Loading user details...
        </div>
      )}

      {/* USERS PANEL */}
      <div className="admin-panel">

        {loading && (
          <p className="admin-loading">
            Loading users...
          </p>
        )}

        {!loading && filteredUsers.length === 0 && (
          <p className="admin-empty">
            {search
              ? "No users match your search."
              : "No users found in this category."}
          </p>
        )}

        {!loading && filteredUsers.length > 0 && (
          <div className="admin-table-wrapper">

            <table className="admin-table">

              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>City</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {pagedUsers.map((u) => (

                  <tr key={u.id}>

                    {/* NAME */}
                    <td>
                      {u.firstName || ""}{" "}
                      {u.middleName || ""}{" "}
                      {u.lastName || ""}
                    </td>

                    {/* EMAIL */}
                    <td>
                      {u.email || "—"}
                    </td>

                    {/* MOBILE */}
                    <td>
                      {u.mobileNumber || "—"}
                    </td>

                    {/* CITY */}
                    <td>
                      {u.address?.city || "—"}
                    </td>

                    {/* STATUS */}
                    <td>
                      <span
                        className={`admin-badge ${u.status
                            ? u.status.toLowerCase()
                            : ""
                          }`}
                      >
                        {u.status || "—"}
                      </span>
                    </td>

                    {/* ACTIONS */}
<td className="admin-table-actions">

  {/* VIEW - Always shown */}
  <button
    type="button"
    className="admin-icon-btn admin-icon-view"
    onClick={() => handleView(u.id)}
    disabled={actingId === u.id}
    title="View user"
    aria-label="View user"
  >
    <svg
      viewBox="0 0 24 24"
      width="17"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  </button>


  {/* =================================================
      ALL USERS
      Show ONLY View + Delete
  ================================================= */}
  {statusFilter === "ALL" && (
    <button
      type="button"
      className="admin-icon-btn admin-icon-delete"
      onClick={() => handleDelete(u.id)}
      disabled={actingId === u.id}
      title="Delete user"
      aria-label="Delete user"
    >
      <svg
        viewBox="0 0 24 24"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v5" />
        <path d="M14 11v5" />
      </svg>
    </button>
  )}


  {/* =================================================
      PENDING
      Show ONLY View + Approve + Reject
  ================================================= */}
  {statusFilter === "PENDING" && (
    <>
      <button
        type="button"
        className="admin-icon-btn admin-icon-approve admin-text-action"
        disabled={actingId === u.id}
        onClick={() => handleApprove(u.id)}
        title="Approve user"
        aria-label="Approve user"
      >
        Approve
      </button>

      <button
        type="button"
        className="admin-icon-btn admin-icon-reject admin-text-action"
        disabled={actingId === u.id}
        onClick={() => handleReject(u.id)}
        title="Reject user"
        aria-label="Reject user"
      >
        Reject
      </button>
    </>
  )}


  {/* =================================================
      APPROVED
      Show View + Resend Credentials + Delete
  ================================================= */}
  {statusFilter === "APPROVED" && (
    <>
      <button
        type="button"
        className="admin-icon-btn admin-icon-credentials admin-text-action"
        onClick={() => handleRegenerateCredentials(u.id)}
        disabled={actingId === u.id}
        title="Generate a new temporary password and email credentials"
        aria-label="Generate a new temporary password and email credentials"
      >
        {actingId === u.id ? "Sending…" : "Resend Credentials"}
      </button>

      <button
        type="button"
        className="admin-icon-btn admin-icon-delete"
      onClick={() => handleDelete(u.id)}
      disabled={actingId === u.id}
      title="Delete user"
      aria-label="Delete user"
    >
      <svg
        viewBox="0 0 24 24"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v5" />
        <path d="M14 11v5" />
      </svg>
    </button>
    </>
  )}


  {/* =================================================
      REJECTED
      Show ONLY View + Delete
  ================================================= */}
  {statusFilter === "REJECTED" && (
    <button
      type="button"
      className="admin-icon-btn admin-icon-delete"
      onClick={() => handleDelete(u.id)}
      disabled={actingId === u.id}
      title="Delete user"
      aria-label="Delete user"
    >
      <svg
        viewBox="0 0 24 24"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
        <path d="M19 6l-1 14H6L5 6" />
        <path d="M10 11v5" />
        <path d="M14 11v5" />
      </svg>
    </button>
  )}

</td>
                  </tr>

                ))}

              </tbody>

            </table>

          </div>
        )}

        {!loading && filteredUsers.length > 0 && (
          <div className="admin-pagination">
            <span className="admin-pagination-info">
              Showing {(safePage - 1) * PAGE_SIZE + 1}–
              {Math.min(safePage * PAGE_SIZE, filteredUsers.length)} of{" "}
              {filteredUsers.length}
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

              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (n) =>
                    n === 1 ||
                    n === totalPages ||
                    Math.abs(n - safePage) <= 1
                )
                .reduce((acc, n, idx, arr) => {
                  if (idx > 0 && n - arr[idx - 1] > 1) acc.push("…");
                  acc.push(n);
                  return acc;
                }, [])
                .map((n, idx) =>
                  n === "…" ? (
                    <span key={`ellipsis-${idx}`} className="admin-page-ellipsis">
                      …
                    </span>
                  ) : (
                    <button
                      key={n}
                      type="button"
                      className={"admin-page-btn" + (n === safePage ? " active" : "")}
                      onClick={() => setPage(n)}
                    >
                      {n}
                    </button>
                  )
                )}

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

      {/* =====================================================
          VIEW USER MODAL
          ===================================================== */}

      {selectedUser && (
        <div
          className="admin-modal-overlay"
          onClick={closeViewModal}
        >

          <div
            className="admin-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="admin-modal-header">

              <h2>
                User Details
              </h2>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeViewModal}
              >
                ×
              </button>

            </div>

            <div className="admin-user-details">

              <div className="detail-item">
                <strong>User ID</strong>
                <span>
                  {selectedUser.id}
                </span>
              </div>

              <div className="detail-item">
                <strong>First Name</strong>
                <span>
                  {selectedUser.firstName || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Middle Name</strong>
                <span>
                  {selectedUser.middleName || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Last Name</strong>
                <span>
                  {selectedUser.lastName || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Age</strong>
                <span>
                  {selectedUser.age || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Gender</strong>
                <span>
                  {selectedUser.gender || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Date of Birth</strong>
                <span>
                  {selectedUser.dateOfBirth || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Email</strong>
                <span>
                  {selectedUser.email || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Mobile Number</strong>
                <span>
                  {selectedUser.mobileNumber || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Alternate Contact</strong>
                <span>
                  {selectedUser.alternateContactNumber ||
                    "—"}
                </span>
              </div>

              <div className="detail-item admin-government-id-detail">
                <strong>Government ID</strong>
                <span>{selectedUser.governmentIdType || "—"}</span>
                {selectedUser.documentPath ? (/\.(jpe?g|png|webp|gif)$/i.test(selectedUser.documentPath) ? (
                  <a className="admin-government-id-preview" href={`${API_BASE_URL}/uploads/${selectedUser.documentPath}`} target="_blank" rel="noreferrer">
                    <img src={`${API_BASE_URL}/uploads/${selectedUser.documentPath}`} alt="Government ID document" />
                  </a>
                ) : (
                  <a className="admin-government-id-file" href={`${API_BASE_URL}/uploads/${selectedUser.documentPath}`} target="_blank" rel="noreferrer">View uploaded document →</a>
                )) : <small className="admin-government-id-missing">No document uploaded</small>}
              </div>

              <div className="detail-item">
                <strong>Status</strong>
                <span>
                  {selectedUser.status || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Username</strong>
                <span>
                  {selectedUser.username || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Login Credentials</strong>
                <span>
                  {selectedUser.status === "APPROVED"
                    ? "Temporary password is sent by email"
                    : "Generated when the account is approved"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Active</strong>
                <span>
                  {selectedUser.active
                    ? "Yes"
                    : "No"}
                </span>
              </div>

              <div className="detail-item">
                <strong>First Login</strong>
                <span>
                  {selectedUser.firstLogin
                    ? "Yes"
                    : "No"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Created At</strong>
                <span>
                  {selectedUser.createdAt || "—"}
                </span>
              </div>

            </div>

            <h3 className="admin-modal-subtitle">
              Address Details
            </h3>

            <div className="admin-user-details">

              <div className="detail-item">
                <strong>House / Flat Number</strong>
                <span>
                  {selectedUser.address
                    ?.houseNumber || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Street</strong>
                <span>
                  {selectedUser.address
                    ?.street || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Area</strong>
                <span>
                  {selectedUser.address
                    ?.area || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Landmark</strong>
                <span>
                  {selectedUser.address
                    ?.landmark || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>City</strong>
                <span>
                  {selectedUser.address
                    ?.city || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>State</strong>
                <span>
                  {selectedUser.address
                    ?.state || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>PIN Code</strong>
                <span>
                  {selectedUser.address
                    ?.pinCode || "—"}
                </span>
              </div>

              <div className="detail-item">
                <strong>Country</strong>
                <span>
                  {selectedUser.address
                    ?.country || "—"}
                </span>
              </div>

            </div>

            <div className="admin-modal-footer">

              <button
                type="button"
                className="admin-btn admin-btn-edit"
                onClick={() => {
                  closeViewModal();
                  handleEdit(
                    selectedUser.id
                  );
                }}
              >
                Edit User
              </button>

              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={closeViewModal}
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =====================================================
          EDIT USER MODAL
          ===================================================== */}

      {editingUser && (
        <div
          className="admin-modal-overlay"
          onClick={closeEditModal}
        >

          <div
            className="admin-modal admin-edit-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >

            <div className="admin-modal-header">

              <h2>
                Edit User
              </h2>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeEditModal}
              >
                ×
              </button>

            </div>

            <form onSubmit={handleUpdate}>

              <div className="admin-form-grid">

                <div className="admin-form-group">
                  <label>
                    First Name
                  </label>

                  <input
                    type="text"
                    name="firstName"
                    value={
                      editingUser.firstName || ""
                    }
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Middle Name
                  </label>

                  <input
                    type="text"
                    name="middleName"
                    value={
                      editingUser.middleName || ""
                    }
                    onChange={handleEditChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Last Name
                  </label>

                  <input
                    type="text"
                    name="lastName"
                    value={
                      editingUser.lastName || ""
                    }
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Age
                  </label>

                  <input
                    type="number"
                    name="age"
                    value={
                      editingUser.age || ""
                    }
                    onChange={handleEditChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Gender
                  </label>

                  <select
                    name="gender"
                    value={
                      editingUser.gender || ""
                    }
                    onChange={handleEditChange}
                  >
                    <option value="">
                      Select Gender
                    </option>

                    <option value="MALE">
                      Male
                    </option>

                    <option value="FEMALE">
                      Female
                    </option>

                    <option value="OTHER">
                      Other
                    </option>
                  </select>
                </div>

                <div className="admin-form-group">
                  <label>
                    Date of Birth
                  </label>

                  <input
                    type="date"
                    name="dateOfBirth"
                    value={
                      editingUser.dateOfBirth || ""
                    }
                    onChange={handleEditChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Mobile Number
                  </label>

                  <input
                    type="text"
                    name="mobileNumber"
                    value={
                      editingUser.mobileNumber ||
                      ""
                    }
                    onChange={handleEditChange}
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Alternate Contact
                  </label>

                  <input
                    type="text"
                    name="alternateContactNumber"
                    value={
                      editingUser.alternateContactNumber ||
                      ""
                    }
                    onChange={handleEditChange}
                  />
                </div>

                <div className="admin-form-group admin-form-full">
                  <label>
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={
                      editingUser.email || ""
                    }
                    onChange={handleEditChange}
                    required
                  />
                </div>

              </div>

              {/* ADDRESS */}

              <h3 className="admin-modal-subtitle">
                Address Details
              </h3>

              <div className="admin-form-grid">

                <div className="admin-form-group">
                  <label>
                    House / Flat Number
                  </label>

                  <input
                    type="text"
                    name="houseNumber"
                    value={
                      editingUser.address
                        ?.houseNumber || ""
                    }
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Street
                  </label>

                  <input
                    type="text"
                    name="street"
                    value={
                      editingUser.address
                        ?.street || ""
                    }
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Area
                  </label>

                  <input
                    type="text"
                    name="area"
                    value={
                      editingUser.address
                        ?.area || ""
                    }
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Landmark
                  </label>

                  <input
                    type="text"
                    name="landmark"
                    value={
                      editingUser.address
                        ?.landmark || ""
                    }
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    City
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={
                      editingUser.address
                        ?.city || ""
                    }
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    State
                  </label>

                  <input
                    type="text"
                    name="state"
                    value={
                      editingUser.address
                        ?.state || ""
                    }
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    PIN Code
                  </label>

                  <input
                    type="text"
                    name="pinCode"
                    value={
                      editingUser.address
                        ?.pinCode || ""
                    }
                    onChange={handleAddressChange}
                  />
                </div>

                <div className="admin-form-group">
                  <label>
                    Country
                  </label>

                  <input
                    type="text"
                    name="country"
                    value={
                      editingUser.address
                        ?.country || ""
                    }
                    onChange={handleAddressChange}
                  />
                </div>

              </div>

              {/* FORM BUTTONS */}

              <div className="admin-modal-footer">

                <button
                  type="submit"
                  className="admin-btn admin-btn-save"
                  disabled={
                    actingId === editingUser.id
                  }
                >
                  {actingId === editingUser.id
                    ? "Saving..."
                    : "Save Changes"}
                </button>

                <button
                  type="button"
                  className="admin-btn admin-btn-secondary"
                  onClick={closeEditModal}
                  disabled={
                    actingId === editingUser.id
                  }
                >
                  Cancel
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default AdminUsers;