import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getPublishedArticles } from "../../services/api";
import Pagination from "../../components/Pagination";
import { getArticleImage } from "../../utils/categoryImages";
import "./sustainability-pages.css";

const PAGE_SIZE = 6;

function Articles() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getPublishedArticles()
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message || "Could not load articles."))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(
    () => [...new Set(items.map((article) => article.category).filter(Boolean))],
    [items]
  );

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return items.filter((article) => {
      const haystack = `${article.title || ""} ${article.summary || ""} ${article.category || ""}`.toLowerCase();
      return haystack.includes(term) && (!category || article.category === category);
    });
  }, [items, q, category]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => setPage(1), [q, category]);
  useEffect(() => {
    if (page > pageCount) setPage(pageCount);
  }, [page, pageCount]);

  return (
    <div className="m3-page m3-articles-page">

      <header className="m3-library-header">
        <div className="m3-library-heading">
          <span className="m3-page-eyebrow">SUSTAINABILITY LIBRARY</span>
          <h1>Ideas that make lower-carbon living easier.</h1>
          <p>Explore practical sustainability stories, guidance and simple actions you can apply every day.</p>
        </div>
        <div className="m3-library-total" aria-label={`${filtered.length} published articles`}>
          <strong>{filtered.length}</strong>
          <span>Published articles</span>
        </div>
      </header>

      {error && <div className="m3-form-error">{error}</div>}

      <section className="m3-library-toolbar" aria-label="Article filters">
        <div className="m3-toolbar-summary">
          <span className="m3-card-eyebrow">EXPLORE</span>
          <strong>{filtered.length} {filtered.length === 1 ? "published article" : "published articles"}</strong>
        </div>

        <div className="m3-search-wrap">
          <label className="m3-search-box">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" />
              <path d="M16 16l5 5" />
            </svg>
            <input
              placeholder="Search articles..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search articles"
            />
            {q && (
              <button type="button" className="m3-search-clear" onClick={() => setQ("")} aria-label="Clear search">
                ×
              </button>
            )}
          </label>

          <label className="m3-filter-select">
            <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter articles by category">
              <option value="">All categories</option>
              {categories.map((value) => <option key={value} value={value}>{value}</option>)}
            </select>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M7 10l5 5 5-5" />
            </svg>
          </label>
        </div>
      </section>

      {loading && (
        <div className="m3-article-grid">
          {Array.from({ length: 6 }, (_, i) => <div className="m3-skeleton m3-article-skeleton" key={i} />)}
        </div>
      )}

      {!loading && !visible.length && (
        <div className="m3-empty-state wide">
          <span className="m3-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M5 4.5h10l4 4v11H5z"/><path d="M15 4.5v5h4M8 13h8M8 16.5h5"/></svg>
          </span>
          <b>No published articles found</b>
          <small>Try another search term or category.</small>
        </div>
      )}

      {!loading && visible.length > 0 && (
        <>
          <div className="m3-article-grid">
            {visible.map((article) => {
              const image = getArticleImage(article);
              const date = article.publishedAt
                ? new Date(article.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
                : "Recently published";

              return (
                <Link className="m3-article-card" to={`/user/articles/${article.slug}`} key={article.id}>
                  <div className="m3-article-image">
                    <img src={image} alt="" />
                    <span>{article.category || "Sustainability"}</span>
                  </div>
                  <div className="m3-article-body">
                    <div className="m3-article-meta">
                      <span>{date}</span>
                      <span className="m3-meta-dot" aria-hidden="true" />
                      <span>CarbonTrack</span>
                    </div>
                    <h3>{article.title}</h3>
                    <p>{article.summary || `${article.content || ""}`.slice(0, 150)}</p>
                    <span className="m3-read-link">Read article <span aria-hidden="true">→</span></span>
                  </div>
                </Link>
              );
            })}
          </div>
          <Pagination page={page} pageCount={pageCount} onChange={setPage} label="articles" totalItems={filtered.length} alwaysShow />
        </>
      )}
    </div>
  );
}

export default Articles;
