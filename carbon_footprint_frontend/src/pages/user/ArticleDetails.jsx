import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getPublishedArticle } from "../../services/api";
import { getArticleImage } from "../../utils/categoryImages";
import "./sustainability-pages.css";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recently published";

const Icon = ({ name, size = 18 }) => {
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    book: <><path d="M5 4.5a2 2 0 0 1 2-2h11v18H7a2 2 0 0 1-2 2z" /><path d="M5 4.5v18" /><path d="M8 7h7M8 10.5h7" /></>,
    calendar: <><rect x="3.5" y="5" width="17" height="16" rx="2" /><path d="M7 3v4M17 3v4M3.5 9h17" /></>,
    clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7v5l3.5 2" /></>,
    tag: <><path d="M4 5.5v6l8.5 8.5 7-7L11 4.5H5a1 1 0 0 0-1 1Z" /><circle cx="8" cy="8.5" r="1" /></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
};

function ArticleDetails() {
  const { slug } = useParams();
  const [article, setArticle] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setArticle(null);
      setError("");
      try {
        const data = await getPublishedArticle(slug);
        if (!cancelled) setArticle(data);
      } catch (e) {
        if (!cancelled) setError(e.message || "Article not found.");
      }
    };
    load();
    return () => { cancelled = true; };
  }, [slug]);

  const paragraphs = useMemo(
    () => (article?.content || "").split(/\n+/).map((p) => p.trim()).filter(Boolean),
    [article]
  );

  const readingTime = Math.max(
    2,
    Math.ceil((article?.content || "").split(/\s+/).filter(Boolean).length / 220)
  );

  if (error) {
    return (
      <div className="m3-page m3-article-detail-shell">
        <div className="m3-article-error">
          <span className="m3-detail-icon"><Icon name="book" /></span>
          <b>We couldn't load this article.</b>
          <small>{error}</small>
          <Link to="/user/articles" className="m3-detail-back"><Icon name="arrow" /> Back to articles</Link>
        </div>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="m3-page m3-article-detail-shell">
        <div className="m3-article-loading"><span className="m3-loading-dot" /> Loading article</div>
      </div>
    );
  }

  const image = getArticleImage(article);
  const category = article.category || "Sustainability";

  return (
    <article className="m3-page m3-article-detail-shell">
      <div className="m3-article-reader-topbar">
        <Link to="/user/articles" className="m3-detail-back"><Icon name="arrow" /> <span>Back to articles</span></Link>
        <span className="m3-detail-series">CarbonTrack / Sustainability Library</span>
      </div>

      <section className="m3-article-hero-card">
        <div className="m3-article-hero-copy">
          <span className="m3-detail-category"><Icon name="tag" size={13} /> {category}</span>
          <h1>{article.title}</h1>
          <p>{article.summary || "Practical guidance and clear actions for a lower-carbon lifestyle."}</p>
          <div className="m3-article-author-row">
            <span className="m3-author-avatar">{(article.author || "C").slice(0, 1).toUpperCase()}</span>
            <div><strong>{article.author || "CarbonTrack Editorial"}</strong><small>CarbonTrack Sustainability Library</small></div>
          </div>
        </div>
        <div className="m3-article-hero-media">
          <img src={image} alt={article.title} />
          <span className="m3-hero-image-label">FEATURED ARTICLE</span>
        </div>
      </section>

      <section className="m3-article-meta-grid" aria-label="Article information">
        <div className="m3-article-meta-card"><span className="m3-meta-icon"><Icon name="tag" /></span><div><small>Category</small><strong>{category}</strong></div></div>
        <div className="m3-article-meta-card"><span className="m3-meta-icon"><Icon name="calendar" /></span><div><small>Published</small><strong>{formatDate(article.publishedAt)}</strong></div></div>
        <div className="m3-article-meta-card"><span className="m3-meta-icon"><Icon name="clock" /></span><div><small>Reading time</small><strong>{readingTime} min read</strong></div></div>
      </section>

      <div className="m3-article-reader-grid">
        <main className="m3-article-content-card">
          <div className="m3-content-card-head"><span>ARTICLE</span><strong>Read & apply</strong></div>
          <div className="m3-detail-content-pro">
            {paragraphs.length ? paragraphs.map((paragraph, index) => (
              <p key={index} className={index === 0 ? "lead" : ""}>{paragraph}</p>
            )) : <p className="lead">This article does not have any published content yet.</p>}
          </div>
        </main>

        <aside className="m3-article-side-stack">
          <section className="m3-article-side-card m3-article-brief-card">
            <span className="m3-side-kicker">ARTICLE BRIEF</span>
            <h3>Key takeaway</h3>
            <p>{article.summary || "A practical sustainability guide from CarbonTrack."}</p>
          </section>
          <section className="m3-article-side-card">
            <span className="m3-side-kicker">QUICK DETAILS</span>
            <div className="m3-side-detail"><Icon name="calendar" size={15} /><span>{formatDate(article.publishedAt)}</span></div>
            <div className="m3-side-detail"><Icon name="clock" size={15} /><span>{readingTime} min reading time</span></div>
            <div className="m3-side-detail"><Icon name="tag" size={15} /><span>{category}</span></div>
          </section>
          <Link to="/user/articles" className="m3-article-back-card"><span>Explore more articles</span><Icon name="arrow" /></Link>
        </aside>
      </div>
    </article>
  );
}

export default ArticleDetails;
