// =========================================================
// CarbonTrack API Service
// =========================================================

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080";

// =========================================================
// Common response handler
// =========================================================

async function parseResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      (body &&
        typeof body === "object" &&
        body.message) ||
      (body &&
        typeof body === "object" &&
        body.errors &&
        Object.values(body.errors).join(" ")) ||
      (typeof body === "string" && body) ||
      `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  // Handles responses like:
  // { data: {...} }
  if (
    body &&
    typeof body === "object" &&
    Object.prototype.hasOwnProperty.call(body, "data")
  ) {
    return body.data;
  }

  return body;
}

// =========================================================
// Authentication headers
// =========================================================

function authHeaders() {
  const token = localStorage.getItem("cft_token");

  return token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : {};
}

// =========================================================
// AUTHENTICATION
// =========================================================

// ---------------------------------------------------------
// Register
// ---------------------------------------------------------

export const registerUser = async (registrationData) => {
  const response = await fetch(
    `${API_BASE_URL}/api/auth/register`,
    {
      method: "POST",
      body: registrationData,
    }
  );

  return parseResponse(response);
};

// ---------------------------------------------------------
// Login
// ---------------------------------------------------------

export const googleLogin = async (credential) => {
  const response = await fetch(`${API_BASE_URL}/api/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  return parseResponse(response);
};

export const loginUser = async ({ email, password }) => {
  const response = await fetch(
    `${API_BASE_URL}/api/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email,
        password,
      }),
    }
  );

  return parseResponse(response);
};

// ---------------------------------------------------------
// Reset password
// ---------------------------------------------------------

export const resetPassword = async ({
  email,
  newPassword,
}) => {
  const response = await fetch(
    `${API_BASE_URL}/api/auth/reset-password`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify({
        email,
        newPassword,
      }),
    }
  );

  return parseResponse(response);
};

// =========================================================
// ADMIN - DASHBOARD
// =========================================================

// ---------------------------------------------------------
// Dashboard statistics
// ---------------------------------------------------------

export const getDashboardStats = async () => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/dashboard/stats`,
    {
      method: "GET",
      headers: {
        ...authHeaders(),
      },
    }
  );

  return parseResponse(response);
};

// =========================================================
// ADMIN - USER MANAGEMENT
// =========================================================

// ---------------------------------------------------------
// Get all users
// ---------------------------------------------------------

export const getUsers = async (status = "ALL") => {
  const url =
    status === "ALL"
      ? `${API_BASE_URL}/api/admin/users`
      : `${API_BASE_URL}/api/admin/users/status/${status}`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      ...authHeaders(),
    },
  });

  return parseResponse(response);
};

// ---------------------------------------------------------
// Get single user
// ---------------------------------------------------------

export const getUserById = async (id) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/users/${id}`,
    {
      method: "GET",
      headers: {
        ...authHeaders(),
      },
    }
  );

  return parseResponse(response);
};

// ---------------------------------------------------------
// Update user
// ---------------------------------------------------------

export const updateUser = async (id, userData) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/users/${id}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders(),
      },
      body: JSON.stringify(userData),
    }
  );

  return parseResponse(response);
};

// ---------------------------------------------------------
// Delete user
// ---------------------------------------------------------

export const deleteUser = async (id) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/users/${id}`,
    {
      method: "DELETE",
      headers: {
        ...authHeaders(),
      },
    }
  );

  return parseResponse(response);
};

// ---------------------------------------------------------
// Approve user
// ---------------------------------------------------------

export const approveUser = async (id) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/users/${id}/approve`,
    {
      method: "PUT",
      headers: {
        ...authHeaders(),
      },
    }
  );

  return parseResponse(response);
};

// ---------------------------------------------------------
// Reject user
// ---------------------------------------------------------

export const rejectUser = async (id) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/users/${id}/reject`,
    {
      method: "PUT",
      headers: {
        ...authHeaders(),
      },
    }
  );

  return parseResponse(response);
};

// ---------------------------------------------------------
// Regenerate temporary password
// ---------------------------------------------------------

export const regenerateTemporaryPassword = async (id) => {
  const response = await fetch(
    `${API_BASE_URL}/api/admin/users/${id}/regenerate-password`,
    {
      method: "POST",
      headers: {
        ...authHeaders(),
      },
    }
  );

  return parseResponse(response);
};

// =========================================================
// COMMON JSON HELPERS
// =========================================================

function jsonHeaders() {
  return {
    "Content-Type": "application/json",
    ...authHeaders(),
  };
}

async function getJson(path) {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method: "GET",
      headers: {
        ...authHeaders(),
      },
    }
  );

  return parseResponse(response);
}

async function postJson(path, payload) {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method: "POST",
      headers: jsonHeaders(),
      body: JSON.stringify(payload),
    }
  );

  return parseResponse(response);
}

async function putJson(path, payload) {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method: "PUT",
      headers: jsonHeaders(),
      body:
        payload === undefined
          ? undefined
          : JSON.stringify(payload),
    }
  );

  return parseResponse(response);
}

async function deleteJson(path) {
  const response = await fetch(
    `${API_BASE_URL}${path}`,
    {
      method: "DELETE",
      headers: {
        ...authHeaders(),
      },
    }
  );

  return parseResponse(response);
}

// =========================================================
// CATEGORY MANAGEMENT
// =========================================================

export const getCategories = () =>
  getJson("/api/categories");

export const createCategory = (payload) =>
  postJson("/api/admin/categories", payload);

export const updateCategory = (id, payload) =>
  putJson(`/api/admin/categories/${id}`, payload);

export const deleteCategory = (id) =>
  deleteJson(`/api/admin/categories/${id}`);

export const toggleCategoryStatus = (id) =>
  putJson(`/api/admin/categories/${id}/status`);

// =========================================================
// ACTIVITY TYPE MANAGEMENT
// =========================================================

export const getActivityTypes = (categoryId) =>
  getJson(
    categoryId
      ? `/api/activity-types?categoryId=${categoryId}`
      : "/api/activity-types"
  );

export const createActivityType = (payload) =>
  postJson("/api/admin/activity-types", payload);

export const updateActivityType = (id, payload) =>
  putJson(`/api/admin/activity-types/${id}`, payload);

export const deleteActivityType = (id) =>
  deleteJson(`/api/admin/activity-types/${id}`);

// =========================================================
// EMISSION FACTOR MANAGEMENT
// =========================================================

export const getEmissionFactors = (activityTypeId) =>
  getJson(
    activityTypeId
      ? `/api/admin/emission-factors?activityTypeId=${activityTypeId}`
      : "/api/admin/emission-factors"
  );

export const createEmissionFactor = (payload) =>
  postJson("/api/admin/emission-factors", payload);

export const updateEmissionFactor = (id, payload) =>
  putJson(`/api/admin/emission-factors/${id}`, payload);

export const deleteEmissionFactor = (id) =>
  deleteJson(`/api/admin/emission-factors/${id}`);

// =========================================================
// USER ACTIVITY LOGGING
// =========================================================

// Get my activities

export const getMyActivities = (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.categoryId) {
    params.set("categoryId", filters.categoryId);
  }

  if (filters.from) {
    params.set("from", filters.from);
  }

  if (filters.to) {
    params.set("to", filters.to);
  }

  const queryString = params.toString();

  return getJson(
    `/api/user/activities${
      queryString ? `?${queryString}` : ""
    }`
  );
};

// Create activity

export const createActivityLog = (payload) =>
  postJson("/api/user/activities", payload);

// Update activity

export const updateActivityLog = (id, payload) =>
  putJson(`/api/user/activities/${id}`, payload);

// Delete activity

export const deleteActivityLog = (id) =>
  deleteJson(`/api/user/activities/${id}`);

// =========================================================
// EMISSION CALCULATION
// =========================================================

// Preview emission

export const previewEmission = (
  activityTypeId,
  quantity
) =>
  getJson(
    `/api/activity-types/${activityTypeId}/emission-preview?quantity=${quantity}`
  );

// My emission summary

export const getMyEmissionSummary = () =>
  getJson("/api/user/activities/summary");

// =========================================================
// DEFAULT EXPORT
// =========================================================

export default API_BASE_URL;
// =========================================================
// MILESTONE 3 - RECOMMENDATIONS & ALERTS
// =========================================================
export const getRecommendations = () => getJson("/api/user/recommendations");
export const getAlerts = () => getJson("/api/user/alerts");
export const markAlertRead = (id) => fetch(`${API_BASE_URL}/api/user/alerts/${id}/read`, { method: "PATCH", headers: { ...authHeaders() } }).then(parseResponse);
export const markAllAlertsRead = () => fetch(`${API_BASE_URL}/api/user/alerts/read-all`, { method: "PATCH", headers: { ...authHeaders() } }).then(parseResponse);
export const dismissAlert = (id) => fetch(`${API_BASE_URL}/api/user/alerts/${id}/dismiss`, { method: "PATCH", headers: { ...authHeaders() } }).then(parseResponse);

// =========================================================
// MILESTONE 3 - GOALS
// =========================================================
export const getGoals = () => getJson("/api/goals");
export const getCurrentGoal = () => getJson("/api/goals/current");
export const getGoalProgress = () => getJson("/api/goals/progress");
export const createGoal = (payload) => postJson("/api/goals", payload);
export const updateGoal = (id, payload) => putJson(`/api/goals/${id}`, payload);
export const deleteGoal = (id) => deleteJson(`/api/goals/${id}`);

// =========================================================
// MILESTONE 3 - ARTICLES
// =========================================================
export const getPublishedArticles = () => getJson("/api/articles");
export const getPublishedArticle = (slug) => getJson(`/api/articles/${encodeURIComponent(slug)}`);
export const getAdminArticles = () => getJson("/api/admin/articles");
export const getAdminArticle = (id) => getJson(`/api/admin/articles/${id}`);
export const createArticle = (payload) => postJson("/api/admin/articles", payload);
export const updateArticle = (id, payload) => putJson(`/api/admin/articles/${id}`, payload);
export const publishArticle = (id) => fetch(`${API_BASE_URL}/api/admin/articles/${id}/publish`, { method: "PATCH", headers: { ...authHeaders() } }).then(parseResponse);
export const archiveArticle = (id) => fetch(`${API_BASE_URL}/api/admin/articles/${id}/archive`, { method: "PATCH", headers: { ...authHeaders() } }).then(parseResponse);
export const deleteArticle = (id) => deleteJson(`/api/admin/articles/${id}`);

// =========================================================
// MILESTONE 3 - EMISSION LIMITS
// =========================================================
export const getEmissionLimits = () => getJson("/api/admin/emission-limits");
export const createEmissionLimit = (payload) => postJson("/api/admin/emission-limits", payload);
export const updateEmissionLimit = (id, payload) => putJson(`/api/admin/emission-limits/${id}`, payload);
export const deleteEmissionLimit = (id) => deleteJson(`/api/admin/emission-limits/${id}`);

// =========================================================
// MILESTONE 3 - FAQ / CHATBOT
// =========================================================
export const getPublicFaqs = () => getJson("/api/faqs/public");
export const askPublicChatbot = (payload) => postJson("/api/chatbot/public", payload);
export const getUserFaqs = () => getJson("/api/user/faqs");
export const askUserChatbot = (payload) => postJson("/api/user/chatbot", payload);
export const getAdminFaqs = () => getJson("/api/admin/faqs");
export const askAdminChatbot = (payload) => postJson("/api/admin/chatbot", payload);
