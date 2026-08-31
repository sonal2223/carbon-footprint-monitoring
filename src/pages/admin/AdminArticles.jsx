import { useEffect, useMemo, useState } from "react";
import {
  archiveArticle,
  createArticle,
  deleteArticle,
  getAdminArticles,
  publishArticle,
  updateArticle,
} from "../../services/api";
import Pagination from "../../components/Pagination";
import AdminActionIcon from "../../components/AdminActionIcon";
import { getArticleImage } from "../../utils/categoryImages";
import "./content-management.css";

const PAGE_SIZE = 5;

const empty = {
  title: "",
  slug: "",
  summary: "",
  content: "",
  coverImage: "",
  category: "",
};

/* CarbonTrack heading colors */
const EYEBROW_GREEN = "#087F5B";
const HEADING_GREEN = "#003D32";
const DESCRIPTION_COLOR = "#52636B";

const ArticleIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 4h10l4 4v12H5z" />
    <path d="M15 4v5h4M8 13h8M8 17h6" />
  </svg>
);

const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l5 5" />
  </svg>
);

function AdminArticles() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [form, setForm] = useState(empty);
  const [editing, setEditing] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [page, setPage] = useState(1);

  const load = async () => {
    setLoading(true);

    try {
      setItems((await getAdminArticles()) || []);
      setError("");
    } catch (e) {
      setError(e.message || "Could not load articles.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const visibleAll = useMemo(
    () =>
      items.filter((article) => {
        const term = search.trim().toLowerCase();

        const matchesStatus =
          !status || article.status === status;

        const matchesSearch =
          `${article.title || ""} ${article.category || ""}`
            .toLowerCase()
            .includes(term);

        return matchesStatus && matchesSearch;
      }),
    [items, search, status]
  );

  const pageCount = Math.max(
    1,
    Math.ceil(visibleAll.length / PAGE_SIZE)
  );

  const visible = visibleAll.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [search, status]);

  useEffect(() => {
    if (page > pageCount) {
      setPage(pageCount);
    }
  }, [page, pageCount]);

  const save = async (event) => {
    event.preventDefault();

    setSaving(true);
    setError("");

    try {
      if (editing) {
        await updateArticle(editing, form);
      } else {
        await createArticle(form);
      }

      setForm(empty);
      setEditing(null);
      setShowEditor(false);

      await load();
    } catch (e) {
      setError(e.message || "Could not save the article.");
    } finally {
      setSaving(false);
    }
  };

  const edit = (article) => {
    setEditing(article.id);

    setForm({
      title: article.title || "",
      slug: article.slug || "",
      summary: article.summary || "",
      content: article.content || "",
      coverImage: article.coverImage || "",
      category: article.category || "",
    });

    setShowEditor(true);
  };

  const action = async (callback) => {
    try {
      setError("");

      await callback();
      await load();
    } catch (e) {
      setError(e.message || "Could not update the article.");
    }
  };

  const publishedCount = items.filter(
    (a) => a.status === "PUBLISHED"
  ).length;

  const draftCount = items.filter(
    (a) => a.status === "DRAFT"
  ).length;

  const updateField = (field, value) =>
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

  const openCreateEditor = () => {
    setEditing(null);
    setForm(empty);
    setError("");
    setShowEditor(true);
  };

  const closeEditor = () => {
    if (saving) return;

    setShowEditor(false);
    setEditing(null);
    setForm(empty);
  };

  return (
    <div className="m3-admin-page m3-admin-articles-page">

      {/* =====================================================
          PAGE HEADER
          Same theme as "USER MANAGEMENT / All users"
      ====================================================== */}
      <header className="m3-admin-heading">
        <div>
          <span
            className="m3-admin-eyebrow"
            style={{
              color: EYEBROW_GREEN,
              fontWeight: 700,
            }}
          >
            CONTENT MANAGEMENT
          </span>

          <h1
            style={{
              color: HEADING_GREEN,
              fontWeight: 700,
            }}
          >
            Sustainability articles
          </h1>

          <p
            style={{
              color: DESCRIPTION_COLOR,
            }}
          >
            Create, review and publish the content available
            in the CarbonTrack sustainability library.
          </p>
        </div>

        <div className="m3-admin-heading-actions">
          <div className="m3-admin-heading-stats">

            <div>
              <strong>{items.length}</strong>
              <span>Total</span>
            </div>

            <div>
              <strong>{publishedCount}</strong>
              <span>Published</span>
            </div>

            <div>
              <strong>{draftCount}</strong>
              <span>Drafts</span>
            </div>

          </div>

          <button
            type="button"
            className="m3-admin-create-btn"
            onClick={openCreateEditor}
          >
            <ArticleIcon />
            <span>Add article</span>
          </button>
        </div>
      </header>

      {/* ERROR */}
      {error && (
        <div
          className="m3-admin-error"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* =====================================================
          ARTICLE LIBRARY
      ====================================================== */}
      <section className="m3-admin-list m3-article-library">

        <div className="m3-admin-list-head">

          <div>

            <span
              className="m3-admin-eyebrow"
              style={{
                color: EYEBROW_GREEN,
                fontWeight: 700,
              }}
            >
              PUBLISHING WORKSPACE
            </span>

            <h2
              style={{
                color: HEADING_GREEN,
                fontWeight: 700,
              }}
            >
              Article library
            </h2>

            <p
              style={{
                color: DESCRIPTION_COLOR,
              }}
            >
              Manage drafts, published content and
              archived articles.
            </p>

          </div>

          <span className="m3-admin-count">
            {items.length} total
          </span>

        </div>

        {/* =====================================================
            SEARCH + FILTER
        ====================================================== */}
        <div className="m3-admin-filters">

          <label className="m3-admin-search">

            <SearchIcon />

            <input
              placeholder="Search by title or category..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </label>

          <label className="m3-admin-status-select">

            <select
              value={status}
              onChange={(e) =>
                setStatus(e.target.value)
              }
            >
              <option value="">
                All statuses
              </option>

              <option value="DRAFT">
                Draft
              </option>

              <option value="PUBLISHED">
                Published
              </option>

              <option value="ARCHIVED">
                Archived
              </option>
            </select>

          </label>

        </div>

        {/* LOADING */}
        {loading && (
          <div className="m3-admin-library-loading">
            Loading article library...
          </div>
        )}

        {/* EMPTY */}
        {!loading && !visible.length && (
          <div className="m3-empty-state">

            <span className="m3-empty-icon">
              <ArticleIcon />
            </span>

            <b>No articles match</b>

            <small>
              Try another search or create a new article.
            </small>

          </div>
        )}

        {/* =====================================================
            ARTICLES
        ====================================================== */}
        {!loading &&
          visible.map((article) => (
            <article
              className="m3-admin-article"
              key={article.id}
            >

              <div className="m3-admin-article-main">

                <div className="m3-admin-thumb">
                  <img
                    src={getArticleImage(article)}
                    alt=""
                  />
                </div>

                <div className="m3-admin-article-info">

                  <span
                    className={`m3-status ${String(
                      article.status || "DRAFT"
                    ).toLowerCase()}`}
                  >
                    {article.status || "DRAFT"}
                  </span>

                  <h3>
                    {article.title}
                  </h3>

                  <small>
                    {article.category ||
                      "Sustainability"}{" "}
                    <i aria-hidden="true">
                      ·
                    </i>{" "}
                    {article.author ||
                      "CarbonTrack"}
                  </small>

                </div>

              </div>

              {/* ACTIONS */}
              <div className="m3-row-actions m3-icon-actions">

                <AdminActionIcon
                  type="edit"
                  label="Edit article"
                  onClick={() => edit(article)}
                />

                {article.status !== "PUBLISHED" && (
                  <AdminActionIcon
                    type="power"
                    label="Publish article"
                    onClick={() =>
                      action(() =>
                        publishArticle(article.id)
                      )
                    }
                  />
                )}

                {article.status !== "ARCHIVED" && (
                  <AdminActionIcon
                    type="archive"
                    label="Archive article"
                    onClick={() =>
                      action(() =>
                        archiveArticle(article.id)
                      )
                    }
                  />
                )}

                <AdminActionIcon
                  type="delete"
                  label="Delete article"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Delete this article?"
                      )
                    ) {
                      action(() =>
                        deleteArticle(article.id)
                      );
                    }
                  }}
                />

              </div>

            </article>
          ))}

        {/* PAGINATION */}
        <Pagination
          page={page}
          pageCount={pageCount}
          onChange={setPage}
          label="articles"
          totalItems={visibleAll.length}
          alwaysShow
        />

      </section>

      {/* =====================================================
          ADD / EDIT ARTICLE MODAL
      ====================================================== */}
      {showEditor && (
        <div
          className="m3-article-modal-backdrop"
          onMouseDown={closeEditor}
        >

          <div
            className="m3-article-modal"
            onMouseDown={(event) =>
              event.stopPropagation()
            }
          >

            {/* MODAL HEADER */}
            <div className="m3-article-modal-head">

              <div>

                <span
                  className="m3-admin-eyebrow"
                  style={{
                    color: EYEBROW_GREEN,
                    fontWeight: 700,
                  }}
                >
                  {editing
                    ? "UPDATE CONTENT"
                    : "CREATE CONTENT"}
                </span>

                <h2
                  style={{
                    color: HEADING_GREEN,
                    fontWeight: 700,
                  }}
                >
                  {editing
                    ? "Edit article"
                    : "Add article"}
                </h2>

                <p
                  style={{
                    color: DESCRIPTION_COLOR,
                  }}
                >
                  Prepare sustainability content for
                  the CarbonTrack member library.
                </p>

              </div>

              <button
                type="button"
                className="m3-article-modal-close"
                onClick={closeEditor}
                aria-label="Close article editor"
              >
                ×
              </button>

            </div>

            {/* MODAL ERROR */}
            {error && (
              <div
                className="m3-admin-error"
                role="alert"
              >
                {error}
              </div>
            )}

            {/* FORM */}
            <form
              className="m3-admin-form m3-article-editor"
              onSubmit={save}
            >

              <div className="m3-admin-form-top">

                <div className="m3-admin-form-icon">
                  <ArticleIcon />
                </div>

                <span className="m3-admin-status-chip">
                  {editing
                    ? "EDITING"
                    : "DRAFT WORKSPACE"}
                </span>

              </div>

              {/* TITLE + SLUG */}
              <div className="m3-field-group">

                <label>
                  Title

                  <input
                    value={form.title}
                    onChange={(e) =>
                      updateField(
                        "title",
                        e.target.value
                      )
                    }
                    required
                    placeholder="Enter article title"
                  />
                </label>

                <label>
                  Slug

                  <input
                    value={form.slug}
                    onChange={(e) =>
                      updateField(
                        "slug",
                        e.target.value
                      )
                    }
                    placeholder="Auto-generated if empty"
                  />
                </label>

              </div>

              {/* CATEGORY + IMAGE */}
              <div className="m3-admin-form-row">

                <label>
                  Category

                  <input
                    value={form.category}
                    onChange={(e) =>
                      updateField(
                        "category",
                        e.target.value
                      )
                    }
                    placeholder="Energy, transport..."
                  />
                </label>

                <label>
                  Image URL

                  <input
                    value={form.coverImage}
                    onChange={(e) =>
                      updateField(
                        "coverImage",
                        e.target.value
                      )
                    }
                    placeholder="https://..."
                  />
                </label>

              </div>

              {/* SUMMARY */}
              <label>
                Summary

                <textarea
                  rows="3"
                  value={form.summary}
                  onChange={(e) =>
                    updateField(
                      "summary",
                      e.target.value
                    )
                  }
                  placeholder="Short description shown on article cards"
                />
              </label>

              {/* CONTENT */}
              <label>
                Content

                <textarea
                  rows="11"
                  value={form.content}
                  onChange={(e) =>
                    updateField(
                      "content",
                      e.target.value
                    )
                  }
                  required
                  placeholder="Write the article content..."
                />
              </label>

              {/* ACTIONS */}
              <div className="m3-admin-actions">

                <button
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editing
                    ? "Save changes"
                    : "Save draft"}
                </button>

                <button
                  type="button"
                  className="secondary"
                  onClick={closeEditor}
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

export default AdminArticles;