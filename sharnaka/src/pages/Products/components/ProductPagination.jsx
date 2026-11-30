import React from "react";
import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

function getPaginationItems(currentPage, totalPages) {
  if (totalPages <= 1) return [1];

  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([1, totalPages]);

  for (let i = currentPage - 1; i <= currentPage + 1; i += 1) {
    if (i > 1 && i < totalPages) {
      pages.add(i);
    }
  }

  const sortedPages = Array.from(pages).sort((a, b) => a - b);
  const result = [];

  for (let i = 0; i < sortedPages.length; i += 1) {
    const page = sortedPages[i];
    const prev = sortedPages[i - 1];

    if (prev && page - prev > 1) {
      result.push(`ellipsis-${prev}-${page}`);
    }

    result.push(page);
  }

  return result;
}

function ProductsPagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className = "",
}) {
  if (totalPages <= 1) return null;

  const items = getPaginationItems(currentPage, totalPages);
  const canPrev = currentPage > 1;
  const canNext = currentPage < totalPages;

  const goToPage = (page) => {
    if (page < 1 || page > totalPages || page === currentPage) return;
    onPageChange?.(page);
  };

  return (
    <nav
      aria-label="التنقل بين الصفحات"
      className={`mt-8 flex items-center justify-center gap-2 ${className}`}
    >
      {/* Previous Page */}
      <button
        type="button"
        onClick={() => goToPage(currentPage - 1)}
        disabled={!canPrev}
        aria-label="الصفحة السابقة"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border/80 bg-white text-text transition-colors hover:border-[#2f5d46] hover:text-[#2f5d46] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <HiChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Page Numbers & Ellipsis */}
      {items.map((item) => {
        if (typeof item === "string") {
          return (
            <span
              key={item}
              aria-hidden="true"
              className="px-1.5 text-xs font-bold text-muted"
            >
              ...
            </span>
          );
        }

        const isActive = item === currentPage;

        return (
          <button
            key={item}
            type="button"
            onClick={() => goToPage(item)}
            aria-current={isActive ? "page" : undefined}
            className={`h-9 min-w-9 cursor-pointer rounded-xl px-2.5 text-xs font-extrabold transition-all ${
              isActive
                ? "bg-[#2f5d46] text-white shadow-2xs"
                : "border border-border/80 bg-white text-text/85 hover:border-[#2f5d46] hover:text-[#2f5d46]"
            }`}
          >
            {item}
          </button>
        );
      })}

      {/* Next Page */}
      <button
        type="button"
        onClick={() => goToPage(currentPage + 1)}
        disabled={!canNext}
        aria-label="الصفحة التالية"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-border/80 bg-white text-text transition-colors hover:border-[#2f5d46] hover:text-[#2f5d46] disabled:cursor-not-allowed disabled:opacity-40"
      >
        <HiChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

export default ProductsPagination;
