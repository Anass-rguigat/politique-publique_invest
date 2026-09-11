import { useMemo } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { getPaginationItems } from "./paginationRange";

/**
 * Shared professional table pagination for Invest admin (+ reusable elsewhere).
 */
export default function TablePagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  className = "",
}) {
  const safeTotalPages = Math.max(1, Math.floor(Number(totalPages) || 1));
  const safePage = Math.min(safeTotalPages, Math.max(1, Math.floor(Number(page) || 1)));
  const items = useMemo(
    () => getPaginationItems(safePage, safeTotalPages, { siblingCount: 0, boundaryCount: 1 }),
    [safePage, safeTotalPages],
  );

  if (!totalItems || totalItems <= 0 || safeTotalPages <= 1) {
    if (!totalItems || totalItems <= 0) return null;
    const from = 1;
    const to = totalItems;
    return (
      <div className={`p1l-pagination ${className}`.trim()}>
        <span className="p1l-page-info">
          {from}–{to} sur {totalItems}
        </span>
      </div>
    );
  }

  const from = (safePage - 1) * pageSize + 1;
  const to = Math.min(safePage * pageSize, totalItems);
  const go = (next) => {
    const n = Math.min(safeTotalPages, Math.max(1, next));
    if (n !== safePage) onPageChange(n);
  };

  return (
    <div className={`p1l-pagination ${className}`.trim()} role="navigation" aria-label="Pagination">
      <span className="p1l-page-info">
        {from}–{to} sur {totalItems}
        <span className="p1l-page-meta"> · page {safePage} / {safeTotalPages}</span>
      </span>

      <div className="p1l-pager-btns">
        <button
          type="button"
          className="p1l-pager-btn"
          disabled={safePage <= 1}
          onClick={() => go(1)}
          aria-label="Première page"
          title="Première page"
        >
          <ChevronsLeft size={15} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          className="p1l-pager-btn"
          disabled={safePage <= 1}
          onClick={() => go(safePage - 1)}
          aria-label="Page précédente"
          title="Précédent"
        >
          <ChevronLeft size={15} strokeWidth={2.2} />
        </button>

        <div className="p1l-pager-nums" aria-label="Pages">
          {items.map((item, idx) =>
            item === "ellipsis" ? (
              <span key={`e-${idx}`} className="p1l-pager-ellipsis" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`p1l-pager-num${item === safePage ? " is-active" : ""}`}
                onClick={() => go(item)}
                aria-label={`Page ${item}`}
                aria-current={item === safePage ? "page" : undefined}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <button
          type="button"
          className="p1l-pager-btn"
          disabled={safePage >= safeTotalPages}
          onClick={() => go(safePage + 1)}
          aria-label="Page suivante"
          title="Suivant"
        >
          <ChevronRight size={15} strokeWidth={2.2} />
        </button>
        <button
          type="button"
          className="p1l-pager-btn"
          disabled={safePage >= safeTotalPages}
          onClick={() => go(safeTotalPages)}
          aria-label="Dernière page"
          title="Dernière page"
        >
          <ChevronsRight size={15} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  );
}
