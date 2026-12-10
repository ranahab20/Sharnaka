import { useRef } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { LuSearchX, LuFilterX } from "react-icons/lu";
import Button from "../../../components/Button";
import EmptyState from "../../../components/EmptyState";
import ErrorState from "../../../components/ErrorState";
import ProductCard2 from "../../../components/ProductCard2";
import ProductsPagination from "./ProductPagination";

const SORT_OPTIONS = [
  { value: "newest", label: "الأحدث وصولاً" },
  { value: "price_asc", label: "الأقل سعراً" },
  { value: "price_desc", label: "الأعلى سعراً" },
];

function CardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-[22px] border border-border/60 bg-card">
      <div className="aspect-[4/4.4] bg-sand/70" />
      <div className="space-y-3 p-3.5">
        <div className="h-3 w-1/3 rounded bg-sand" />
        <div className="h-4 w-3/4 rounded bg-sand" />
        <div className="h-5 w-1/3 rounded bg-sand" />
        <div className="h-10 rounded-xl bg-sand" />
      </div>
    </div>
  );
}

// Toolbar, grid and pagination of the store.
function ProductsGridSection({
  products,
  meta,
  isLoading,
  isFetching,
  error,
  onRetry,
  sort,
  onSortChange,
  onPageChange,
  searchText,
  hasActiveFilters,
  onClearSearch,
  onResetFilters,
  cartItemIds,
  pendingId,
  onAddToCart,
}) {
  const topRef = useRef(null);

  const handlePageChange = (page) => {
    onPageChange(page);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  let body;
  if (isLoading) {
    body = (
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true">
        {Array.from({ length: 6 }, (_, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
    );
  } else if (error) {
    body = (
      <ErrorState
        title="تعذّر تحميل النتائج"
        message="لم نتمكن من تحميل القطع الآن. تحققي من الاتصال ثم حاولي مجدداً."
        onRetry={onRetry}
        className="rounded-3xl border border-border/80 bg-card"
      />
    );
  } else if (products.length === 0) {
    body = searchText ? (
      <EmptyState
        icon={LuSearchX}
        title="لا توجد نتائج لهذا البحث"
        description="لم نعثر على قطع تطابق كلمات البحث. جرّبي كلمات مختلفة أو أعيدي ضبط البحث."
        action={
          <Button onClick={onClearSearch} className="text-xs font-extrabold">
            مسح البحث
          </Button>
        }
        className="rounded-3xl border border-border/80 bg-card"
      />
    ) : (
      <EmptyState
        icon={LuFilterX}
        title={hasActiveFilters ? "لا قطع تطابق الفلاتر" : "لا توجد قطع متاحة حالياً"}
        description={
          hasActiveFilters
            ? "جرّبي إزالة بعض الفلاتر أو إعادة ضبطها لعرض القطع المتاحة."
            : "نضيف قطعاً جديدة باستمرار، عودي قريباً."
        }
        action={
          hasActiveFilters && (
            <Button onClick={onResetFilters} className="text-xs font-extrabold">
              إعادة ضبط الفلاتر
            </Button>
          )
        }
        className="rounded-3xl border border-border/80 bg-card"
      />
    );
  } else {
    body = (
      <div
        className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 xl:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}
      >
        {products.map((product) => (
          <ProductCard2
            key={product.id}
            product={product}
            inCart={cartItemIds.has(product.id)}
            isAdding={pendingId === product.id}
            onAddToCart={(item) => onAddToCart(item.id)}
          />
        ))}
      </div>
    );
  }

  return (
    <section ref={topRef} aria-label="القطع المعتمدة" className="scroll-mt-6 text-right">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold text-text sm:text-[13px]">
          عرض <span className="font-extrabold">{products.length}</span> قطع من أصل{" "}
          <span className="font-extrabold">{meta?.total ?? 0}</span> قطعة معتمدة متوفرة
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor="products-sort" className="text-xs font-bold text-text">
            ترتيب حسب:
          </label>
          <div className="relative">
            <select
              id="products-sort"
              value={sort || "newest"}
              onChange={(event) => onSortChange(event.target.value)}
              className="h-9 cursor-pointer appearance-none rounded-full border border-sand-line bg-cream pr-4 pl-9 text-xs font-extrabold text-text transition-colors hover:border-olive focus:border-olive focus:outline-none"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <HiChevronDown
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text/75"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {body}

      {!isLoading && !error && (
        <ProductsPagination
          currentPage={meta?.page ?? 1}
          totalPages={meta?.totalPages ?? 1}
          onPageChange={handlePageChange}
        />
      )}
    </section>
  );
}

export default ProductsGridSection;
