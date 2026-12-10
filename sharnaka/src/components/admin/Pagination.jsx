import { LuChevronLeft, LuChevronRight } from "react-icons/lu";

// Page numbers with an ellipsis around the current page.
function pageWindow(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  const result = [];
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) result.push(`gap-${n}`);
    result.push(n);
  });
  return result;
}

const cell =
  "flex h-[38px] min-w-[38px] items-center justify-center rounded-[10px] px-2 text-sm font-bold transition-colors";

// Pagination for admin tables. Hidden when there is one page.
// Usage: <Pagination page={meta.page} totalPages={meta.totalPages} onPageChange={setPage} />
function Pagination({ page = 1, totalPages = 1, onPageChange, className = "" }) {
  if (!totalPages || totalPages <= 1) return null;
  const go = (next) => {
    if (next >= 1 && next <= totalPages && next !== page) onPageChange?.(next);
  };

  return (
    <nav aria-label="التنقل بين الصفحات" className={`flex items-center justify-center gap-2 ${className}`}>
      <button
        type="button"
        onClick={() => go(page - 1)}
        disabled={page <= 1}
        aria-label="الصفحة السابقة"
        className={`${cell} cursor-pointer border border-sand bg-white text-olive hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <LuChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {pageWindow(page, totalPages).map((item) =>
        typeof item === "string" ? (
          <span key={item} className="px-1 text-stone" aria-hidden="true">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => go(item)}
            aria-current={item === page ? "page" : undefined}
            className={`${cell} cursor-pointer ${
              item === page
                ? "bg-olive text-cream-ink"
                : "border border-sand bg-white text-olive hover:bg-cream"
            }`}
          >
            {item}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => go(page + 1)}
        disabled={page >= totalPages}
        aria-label="الصفحة التالية"
        className={`${cell} cursor-pointer border border-sand bg-white text-olive hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40`}
      >
        <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

export default Pagination;
