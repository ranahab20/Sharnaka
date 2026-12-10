import { Link } from "react-router-dom";
import { LuChevronLeft, LuHouse, LuShieldCheck, LuX } from "react-icons/lu";
import { FiSearch } from "react-icons/fi";
import { CATEGORY_LABELS, getLabel } from "../../../lib/labels";

// Store header: breadcrumb, title, search box and category pills (Figma 822:14714).
// categories: facet values [{ value, count }]. search: { text, onChange, submit, clear }.
function StoreHero({ search, categories = [], activeCategory = "", onSelectCategory }) {
  const total = categories.reduce((sum, category) => sum + category.count, 0);
  const pills = [{ value: "", label: "الكل", count: total }].concat(
    categories.map((category) => ({
      value: category.value,
      label: getLabel(CATEGORY_LABELS, category.value),
      count: category.count,
    })),
  );

  const handleSubmit = (event) => {
    event.preventDefault();
    search.submit();
  };

  return (
    <section className="bg-bg2 pt-6 pb-8 sm:pt-8">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <nav aria-label="مسار التنقل" className="mb-5 flex items-center gap-1.5 text-xs font-bold text-text/70">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-text">
            <LuHouse className="h-3.5 w-3.5" aria-hidden="true" />
            الرئيسية
          </Link>
          <LuChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-text">متجر القطع المعتمدة</span>
        </nav>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end lg:gap-10">
          <div className="flex max-w-2xl flex-col items-start">
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-sand-line bg-cream px-3.5 py-1 text-[11px] font-extrabold text-olive">
              <LuShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              فحص مخبري وتعقيم بالبخار 100% لكل قطعة
            </span>
            <h1 className="font-title text-2xl font-bold text-text sm:text-3xl lg:text-[34px]">
              متجر القطع المعتمدة والمفحوصة مخبرياً
            </h1>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-text/85 sm:text-sm">
              تصفحي القطع المختارة بعناية من أرقى الماركات، مفحوصة بدقة، معقمة، وجاهزة لتمنح طفلك
              أناقة مستدامة بسعر أقل.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="البحث في القطع"
            className="flex w-full max-w-md items-center gap-2.5 lg:w-[420px]"
          >
            <div className="relative flex flex-1 items-center">
              <FiSearch className="pointer-events-none absolute right-3 h-4 w-4 text-text/60" aria-hidden="true" />
              <input
                type="search"
                value={search.text}
                onChange={(event) => search.onChange(event.target.value)}
                placeholder="ابحثي عن فستان، معطف، ماركة..."
                aria-label="ابحثي عن قطعة أو ماركة"
                className="h-10 w-full rounded-full border border-border bg-white/60 pr-9 pl-9 text-xs font-medium text-text placeholder:text-text/55 focus:border-olive focus:bg-white focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {search.text && (
                <button
                  type="button"
                  onClick={search.clear}
                  aria-label="مسح البحث"
                  className="absolute left-3 cursor-pointer text-text/60 hover:text-text"
                >
                  <LuX className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="submit"
              className="h-10 shrink-0 cursor-pointer rounded-xl bg-olive px-6 text-xs font-extrabold text-white transition-colors hover:bg-ink"
            >
              بحث
            </button>
          </form>
        </div>

        <div role="group" aria-label="تصنيفات المتجر" className="mt-7 flex flex-wrap items-center gap-2.5">
          {pills.map((pill) => {
            const isActive = activeCategory === pill.value;
            return (
              <button
                key={pill.value || "all"}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectCategory(pill.value)}
                className={`cursor-pointer rounded-full px-5 py-2 text-xs font-extrabold transition-all duration-200 ${
                  isActive
                    ? "bg-olive text-white shadow-xs"
                    : "border border-sand-line bg-white/50 text-text/85 hover:border-olive hover:text-olive"
                }`}
              >
                {pill.label} ({pill.count})
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default StoreHero;
