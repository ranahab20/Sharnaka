import React, { useRef } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { MdAddShoppingCart } from "react-icons/md";
import Button from "../../../components/Button";
import ProductsPagination from "../components/ProductPagination";
import ProductCard2 from "../../../components/ProductCard2";

const SORT_OPTIONS = [
  { value: "newest", label: "الأحدث وصولاً" },
  { value: "price-asc", label: "الأقل سعراً" },
  { value: "price-desc", label: "الأعلى سعراً" },
];

function ProductsGridSection({
  products = [],
  totalCount = 142,
  sortBy = "newest",
  onSortChange,
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  onToggleFavorite,
  onAddToCart,
  onResetFilters,
  className = "",
}) {
  const sectionTopRef = useRef(null);

  const handlePageChange = (nextPage) => {
    onPageChange?.(nextPage);
    sectionTopRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <section
      ref={sectionTopRef}
      aria-label="المنتجات المعتمدة"
      className={`text-right ${className}`}
    >
      {/* Top Toolbar: Sort Control (Right in RTL) + Count Text (Left in RTL) */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative">
          <label htmlFor="products-sort" className="sr-only">
            ترتيب حسب
          </label>
          <select
            id="products-sort"
            value={sortBy}
            onChange={(e) => onSortChange?.(e.target.value)}
            className="h-10 cursor-pointer appearance-none rounded-xl border border-border/80 bg-white pr-4 pl-9 text-xs font-extrabold text-text shadow-2xs transition-colors hover:border-[#2f5d46]/50 focus:border-[#2f5d46] focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                ترتيب حسب: {option.label}
              </option>
            ))}
          </select>
          <HiChevronDown
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text/75"
            aria-hidden="true"
          />
        </div>

        <p className="text-xs font-semibold text-muted sm:text-[13px]">
          عرض{" "}
          <span className="font-extrabold text-text">{products.length}</span>{" "}
          قطع من أصل{" "}
          <span className="font-extrabold text-text">{totalCount}</span> قطعة
          معتمدة متوفرة
        </p>
      </div>

      {/* 3-Column Product Grid */}
      {products.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <ProductCard2
              key={product.id}
              product={product}
              onToggleFavorite={onToggleFavorite}
              onAddToCart={onAddToCart}
              className="rounded-[22px] p-3 shadow-2xs hover:translate-y-0 hover:shadow-sm [&>div:first-child>div:first-child>img]:aspect-[4/3.6] [&>div:last-child]:flex-col [&>div:last-child]:items-stretch [&>div:last-child]:gap-3 [&>div:last-child>div:first-child]:flex-row [&>div:last-child>div:first-child]:items-center [&>div:last-child>div:first-child]:justify-between [&>div:last-child>button]:h-10 [&>div:last-child>button]:w-full [&>div:last-child>button]:gap-2 [&>div:last-child>button]:!rounded-xl [&>div:last-child>button]:!bg-[#2f5d46] [&>div:last-child>button]:!text-white [&>div:last-child>button]:hover:!bg-[#244937]"
            >
              <MdAddShoppingCart className="h-4 w-4" aria-hidden="true" />
              <span className="text-xs font-extrabold">أضيفي للسلة</span>
            </ProductCard2>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border/80 bg-white px-6 py-14 text-center">
          <p className="font-title mb-2 text-base font-bold text-text">
            لا توجد قطع مطابقة لخيارات التصفية الحالية
          </p>
          <p className="mb-5 text-xs font-medium text-muted">
            جربي تغيير الفئة أو العمر أو إعادة ضبط الفلاتر لعرض المزيد من القطع.
          </p>
          <Button
            type="button"
            onClick={onResetFilters}
            radius="rounded-xl"
            className="h-10 px-6 text-xs font-extrabold"
          >
            إعادة ضبط الفلاتر
          </Button>
        </div>
      )}

      {/* Pagination Bar */}
      <ProductsPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </section>
  );
}

export default ProductsGridSection;
