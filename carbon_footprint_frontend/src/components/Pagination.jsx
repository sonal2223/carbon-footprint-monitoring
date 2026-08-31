function Pagination({
  page,
  pageCount,
  onChange,
  label = "items",
  totalItems,
  alwaysShow = false,
}) {
  const total = Number(totalItems ?? 0);

  if (total === 0 || (!alwaysShow && pageCount <= 1)) return null;

  const safePage = Math.min(Math.max(Number(page) || 1, 1), Math.max(pageCount, 1));
  const start = (safePage - 1) * Math.max(1, Math.ceil(total / Math.max(pageCount, 1)));
  const end = Math.min(total, start + Math.max(1, Math.ceil(total / Math.max(pageCount, 1))) - 1);

  const numbers = [];
  if (pageCount <= 5) {
    for (let i = 1; i <= pageCount; i += 1) numbers.push(i);
  } else {
    numbers.push(1);
    if (safePage > 3) numbers.push("…");
    for (let i = Math.max(2, safePage - 1); i <= Math.min(pageCount - 1, safePage + 1); i += 1) {
      numbers.push(i);
    }
    if (safePage < pageCount - 2) numbers.push("…");
    numbers.push(pageCount);
  }

  return (
    <div className="ct-pagination" aria-label={`${label} pagination`}>
      <span className="ct-pagination-summary">
        Showing {start + 1}–{end} of {total}
      </span>
      <div className="ct-pagination-actions">
        <button type="button" disabled={safePage === 1} onClick={() => onChange(safePage - 1)} aria-label="Previous page">←</button>
        {numbers.map((number, index) =>
          number === "…" ? (
            <span key={`ellipsis-${index}`} className="ct-pagination-ellipsis">…</span>
          ) : (
            <button
              type="button"
              key={number}
              className={number === safePage ? "active" : ""}
              onClick={() => onChange(number)}
              aria-current={number === safePage ? "page" : undefined}
            >
              {number}
            </button>
          )
        )}
        <button type="button" disabled={safePage === pageCount} onClick={() => onChange(safePage + 1)} aria-label="Next page">→</button>
      </div>
    </div>
  );
}

export default Pagination;
