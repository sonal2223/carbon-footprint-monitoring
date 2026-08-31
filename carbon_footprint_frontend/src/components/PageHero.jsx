import React from "react";
import "./page-hero.css";

const ICONS = {
  grid: <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
  users: <><circle cx="9" cy="8" r="3"/><path d="M3.5 20c.4-3.4 2.5-5.5 5.5-5.5s5.1 2.1 5.5 5.5"/><circle cx="17" cy="8.5" r="2.4"/><path d="M15.5 14.7c2.4.5 4.1 2.3 4.5 5.3"/></>,
  folder: <path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4l2 2h8A1.5 1.5 0 0 1 20.5 9v8.5A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5Z"/>,
  activity: <path d="M3 12h4l2.5-7 5 14L17 12h4" strokeLinejoin="round"/>,
  leaf: <><path d="M20 4c0 9-6 15-15 15C5 10 11 4 20 4Z"/><path d="M5 19 14 10"/></>,
  target: <><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M22 12h-2M12 22v-2M2 12h2"/></>,
  article: <><path d="M5 3.5h10l4 4v13H5z"/><path d="M15 3.5v5h4M8 13h8M8 17h6"/></>,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 7v5l3 2"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"/></>,
};

export default function PageHero({ eyebrow, title, description, icon = "grid", image, badge, className = "" }) {
  return (
    <header className={`ct-page-hero ${className}`.trim()}>
      <div className="ct-page-hero-copy">
        <span className="ct-page-hero-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
    </header>
  );
}
