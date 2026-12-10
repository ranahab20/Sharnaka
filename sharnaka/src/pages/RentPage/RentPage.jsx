import { useMemo, useRef } from "react";
import {
  LuCalendarCheck,
  LuChevronLeft,
  LuChevronRight,
  LuPackageCheck,
  LuSearch,
  LuShieldCheck,
  LuShirt,
  LuSparkles,
  LuTruck,
} from "react-icons/lu";
import girlboy from "../../assets/girlboy.png";
import Spinner from "../../components/Spinner";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import { useCatalogFacets, useCatalogItems } from "../../hooks/use-catalog";
import { CATEGORY_LABELS, SIZE_LABELS, getLabel } from "../../lib/labels";
import { toCardProduct } from "../../components/shop/catalog-card";
import CollapsibleFilters from "../../components/shop/CollapsibleFilters";
import {
  countPanelFilters,
  useCatalogUrlState,
  useDebouncedUrlSearch,
} from "../../components/shop/use-shop";
import RentCard from "./RentCard";
import RentFilters from "./RentFilters";

const SORT_OPTIONS = [
  { value: "newest", label: "الأحدث وصولاً" },
  { value: "price_asc", label: "الأقل سعراً" },
  { value: "price_desc", label: "الأعلى سعراً" },
];

const HERO_CHIPS = [
  { icon: LuShieldCheck, label: "تعقيم بالبخار والأوزون 100%" },
  { icon: LuCalendarCheck, label: "حجز بالتاريخ الذي يناسبك" },
  { icon: LuTruck, label: "توصيل واستلام مجاني" },
];

const HOW_IT_WORKS = [
  {
    icon: LuCalendarCheck,
    title: "اختاري القطعة والتاريخ",
    description: "حددي موعد المناسبة والمقاس المناسب لطفلك، واحجزي الإطلالة المثالية بضغطة زر.",
  },
  {
    icon: LuShirt,
    title: "استلميها معقمة ومكوية",
    description: "تصل القطعة لباب منزلك مغلفة بعناية، معقمة بالبخار وجاهزة للارتداء فوراً.",
  },
  {
    icon: LuPackageCheck,
    title: "أعيديها بعد المناسبة",
    description: "يمر المندوب لاستلام القطعة في نهاية فترة الإيجار، دون الحاجة لغسلها.",
  },
];

// Categories in display order: occasion wear first.
const CATEGORY_ORDER = ["occasion", "girls", "boys", "newborn", "shoes", "accessories"];

function RentPagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1).filter(
    (number) => number === 1 || number === totalPages || Math.abs(number - page) <= 1,
  );

  const buttonClass =
    "flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-xl border border-sand-line bg-cream px-2.5 text-xs font-extrabold text-ink transition-colors hover:border-olive disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <nav aria-label="التنقل بين الصفحات" className="mt-8 flex items-center justify-center gap-2">
      <button
        type="button"
        className={buttonClass}
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        aria-label="الصفحة السابقة"
      >
        <LuChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
      {pages.map((number, index) => (
        <span key={number} className="flex items-center gap-2">
          {index > 0 && number - pages[index - 1] > 1 && (
            <span aria-hidden="true" className="text-xs font-bold text-stone">
              …
            </span>
          )}
          <button
            type="button"
            onClick={() => onPageChange(number)}
            aria-current={number === page ? "page" : undefined}
            className={
              number === page
                ? "flex h-9 min-w-9 items-center justify-center rounded-xl bg-olive px-2.5 text-xs font-extrabold text-white"
                : buttonClass
            }
          >
            {number}
          </button>
        </span>
      ))}
      <button
        type="button"
        className={buttonClass}
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        aria-label="الصفحة التالية"
      >
        <LuChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

function RentPage() {
  const gridRef = useRef(null);
  const { filters, page, apiParams, update, reset, hasActiveFilters } = useCatalogUrlState({
    mode: "rent",
    limit: 9,
  });
  const search = useDebouncedUrlSearch(filters.search, update);

  const itemsQuery = useCatalogItems(apiParams);
  const facetsQuery = useCatalogFacets({ mode: "rent" });
  const facets = facetsQuery.data;

  const meta = itemsQuery.data?.meta;
  const cards = useMemo(
    () => (itemsQuery.data?.items ?? []).map((item) => toCardProduct(item, { mode: "rent" })),
    [itemsQuery.data],
  );

  const categories = useMemo(() => {
    const list = facets?.categories ?? [];
    const values = new Set(list.map((facet) => facet.value));
    if (filters.category) values.add(filters.category);
    const counts = Object.fromEntries(list.map((facet) => [facet.value, facet.count]));
    return [...values]
      .sort((a, b) => {
        const rank = (value) => (CATEGORY_ORDER.indexOf(value) + 1 || CATEGORY_ORDER.length + 1);
        return rank(a) - rank(b);
      })
      .map((value) => ({ value, label: getLabel(CATEGORY_LABELS, value), count: counts[value] }));
  }, [facets, filters.category]);
  const totalCount = (facets?.categories ?? []).reduce((sum, facet) => sum + facet.count, 0);

  const scrollToGrid = () => gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const handleReset = () => {
    search.clear();
    reset();
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    search.submit();
    scrollToGrid();
  };

  const renderResults = () => {
    if (itemsQuery.isLoading) return <Spinner fullPage label="جاري تحميل القطع..." showLabel />;
    if (itemsQuery.isError) {
      return (
        <ErrorState
          title="تعذّر تحميل النتائج"
          error={itemsQuery.error}
          onRetry={itemsQuery.refetch}
          className="rounded-[22px] bg-card"
        />
      );
    }
    if (cards.length === 0) {
      if (filters.search) {
        return (
          <EmptyState
            icon={LuSearch}
            title="لا توجد نتائج لهذا البحث"
            description="لم نعثر على قطع تطابق كلمات البحث. جرّبي كلمات مختلفة أو أعيدي ضبط البحث."
            action={
              <button
                type="button"
                onClick={search.clear}
                className="cursor-pointer rounded-xl bg-olive px-5 py-2.5 text-xs font-extrabold text-white hover:bg-ink"
              >
                مسح البحث
              </button>
            }
            className="rounded-[22px] bg-card"
          />
        );
      }
      if (hasActiveFilters) {
        return (
          <EmptyState
            title="لا قطع تطابق الفلاتر"
            description="جرّبي إزالة بعض الفلاتر أو إعادة ضبطها لعرض القطع المتاحة."
            action={
              <button
                type="button"
                onClick={handleReset}
                className="cursor-pointer rounded-xl bg-olive px-5 py-2.5 text-xs font-extrabold text-white hover:bg-ink"
              >
                إعادة ضبط الفلاتر
              </button>
            }
            className="rounded-[22px] bg-card"
          />
        );
      }
      return (
        <EmptyState
          title="لا توجد قطع للإيجار حالياً"
          description="نضيف قطع مناسبات جديدة باستمرار، عودي قريباً."
          className="rounded-[22px] bg-card"
        />
      );
    }

    return (
      <>
        <div
          className={`grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 transition-opacity ${
            itemsQuery.isFetching ? "opacity-60" : ""
          }`}
        >
          {cards.map((product) => (
            <RentCard key={product.id} product={product} />
          ))}
        </div>
        <RentPagination
          page={meta?.page ?? page}
          totalPages={meta?.totalPages ?? 1}
          onPageChange={(next) => {
            update({ page: next > 1 ? next : "" });
            scrollToGrid();
          }}
        />
      </>
    );
  };

  return (
    <div dir="rtl" className="min-h-screen bg-bg2 pb-16 text-ink">
      {/* Hero */}
      <section className="mx-auto max-w-[1216px] px-4 pt-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-4 text-right">
            <span className="inline-flex items-center gap-2 rounded-full bg-sand-deep px-4 py-1.5 text-[11px] font-extrabold text-olive">
              <LuSparkles className="h-3.5 w-3.5" aria-hidden="true" />
              أناقة استثنائية لكل مناسبة
            </span>
            <h1 className="font-title text-3xl font-bold leading-snug text-ink sm:text-4xl lg:text-[42px]">
              تأجير ملابس المناسبات والأعياد
            </h1>
            <p className="max-w-xl text-sm leading-7 text-ink/75 sm:text-base">
              امنحي طفلك إطلالة فاخرة من أرقى الماركات العالمية في الأعياد والأفراح بأقل من ربع
              التكلفة، دون عناء التخزين أو الغسيل.
            </p>
            <div className="flex flex-wrap gap-2">
              {HERO_CHIPS.map(({ icon: Icon, label }) => (
                <span
                  key={label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-sand-deep px-3.5 py-1.5 text-[11px] font-bold text-ink/80"
                >
                  <Icon className="h-3.5 w-3.5 text-olive" aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[24px] shadow-md">
            <img
              src={girlboy}
              alt="أطفال بملابس المناسبات"
              className="h-[260px] w-full object-cover sm:h-[340px]"
            />
            <div className="absolute right-4 bottom-4 left-4 flex items-center justify-between gap-3 rounded-2xl bg-cream/95 px-5 py-3 shadow-sm sm:left-auto sm:min-w-[280px]">
              <div>
                <p className="text-[11px] font-bold text-stone">توفير ذكي للعائلة</p>
                <p className="font-title text-base font-bold text-ink">وفري حتى 75% من السعر الأصلي</p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-olive text-white">
                <LuShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>

        {/* Search bar: text search and size; dates are picked on the item page. */}
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          aria-label="البحث في قطع الإيجار"
          className="mt-8 grid grid-cols-1 items-end gap-3 rounded-[22px] bg-card p-4 shadow-sm md:grid-cols-[1.4fr_1fr_auto]"
        >
          <label className="flex flex-col gap-1.5 text-right">
            <span className="text-[11px] font-extrabold text-ink">ابحثي عن قطعة</span>
            <input
              type="search"
              value={search.text}
              onChange={(event) => search.onChange(event.target.value)}
              placeholder="فستان، بدلة، اسم الماركة..."
              className="h-11 rounded-xl border border-sand-line bg-cream px-3 text-sm text-ink placeholder:text-ink/50 focus:border-olive focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-right">
            <span className="text-[11px] font-extrabold text-ink">المقاس / العمر</span>
            <select
              value={filters.size}
              onChange={(event) => update({ size: event.target.value })}
              className="h-11 cursor-pointer rounded-xl border border-sand-line bg-cream px-3 text-sm text-ink focus:border-olive focus:outline-none"
            >
              <option value="">جميع المقاسات</option>
              {(facets?.sizes ?? []).map((facet) => (
                <option key={facet.value} value={facet.value}>
                  {getLabel(SIZE_LABELS, facet.value)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-olive px-6 text-sm font-extrabold text-white transition-colors hover:bg-ink"
          >
            <LuSearch className="h-4 w-4" aria-hidden="true" />
            عرض القطع المتاحة
          </button>
          <p className="text-[11px] text-ink/60 md:col-span-3">
            تختارين تاريخ المناسبة ومدة الإيجار من صفحة القطعة، حيث تظهر الأيام المتاحة والمحجوزة.
          </p>
        </form>
      </section>

      {/* Catalog */}
      <section
        ref={gridRef}
        aria-label="قطع الإيجار"
        className="mx-auto mt-10 max-w-[1216px] scroll-mt-6 px-4 sm:px-6 lg:px-8"
      >
        <div role="tablist" aria-label="التصنيفات" className="mb-6 flex flex-wrap gap-2.5">
          {[{ value: "", label: "الكل", count: totalCount }, ...categories].map((category) => {
            const active = filters.category === category.value;
            return (
              <button
                key={category.value || "all"}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => update({ category: category.value })}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition-colors ${
                  active
                    ? "bg-olive text-white"
                    : "border border-sand-line bg-cream text-ink/80 hover:border-olive"
                }`}
              >
                {category.label}
                {typeof category.count === "number" && category.count > 0 ? ` (${category.count})` : ""}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
          <CollapsibleFilters activeCount={countPanelFilters(filters)}>
            <RentFilters
              facets={facets}
              filters={filters}
              onChange={update}
              onReset={handleReset}
              hasActiveFilters={hasActiveFilters}
            />
          </CollapsibleFilters>

          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-semibold text-ink/80 sm:text-[13px]">
                {meta ? (
                  <>
                    <span className="font-extrabold text-ink">{meta.total}</span> قطعة متاحة للإيجار
                  </>
                ) : (
                  " "
                )}
              </p>
              <label className="flex items-center gap-2 text-xs font-bold text-ink/80">
                ترتيب حسب:
                <select
                  value={filters.sort || "newest"}
                  onChange={(event) =>
                    update({ sort: event.target.value === "newest" ? "" : event.target.value })
                  }
                  className="h-9 cursor-pointer rounded-xl border border-sand-line bg-cream px-3 text-xs font-extrabold text-ink focus:border-olive focus:outline-none"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {renderResults()}
          </div>
        </div>
      </section>

      {/* How renting works */}
      <section className="mx-auto mt-16 max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <p className="mb-2 text-xs font-bold text-stone">بكل بساطة وراحة بال</p>
          <h2 className="font-title text-2xl font-bold text-ink sm:text-3xl">كيف تعمل خدمة التأجير؟</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {HOW_IT_WORKS.map(({ icon: Icon, title, description }) => (
            <div key={title} className="rounded-[20px] border border-sand-line bg-card p-6 text-center">
              <span className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-sand-deep text-olive">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mb-2 font-title text-base font-bold text-ink">{title}</h3>
              <p className="text-xs leading-6 text-ink/70">{description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default RentPage;
