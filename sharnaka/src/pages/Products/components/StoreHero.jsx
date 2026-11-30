import React, { useState } from "react";
import { LuShieldCheck } from "react-icons/lu";
import { FiSearch } from "react-icons/fi";
import SectionHeading from "../../../components/SectionHeading";
import Button from "../../../components/Button";

const DEFAULT_CATEGORIES = [
  { id: "all", label: "الكل", count: 142 },
  { id: "newborn", label: "مواليد 0-12 شهر", count: 38 },
  { id: "girls", label: "بنات", count: 46 },
  { id: "boys", label: "أولاد", count: 39 },
  { id: "accessories", label: "أحذية وإكسسوارات", count: 19 },
];

function StoreHero({
  badgeText = "فحص مخبري وتعقيم بالبخار 100% لكل قطعة",
  title = "متجر القطع المعتمدة والمفحوصة مخبرياً",
  subtitle = "تصفحي مئات القطع المختارة بعناية من أرقى الماركات العالمية، مفحوصة بدقة، معقمة، وجاهزة لتمنح طفلك أناقة مستدامة بتوفير يصل إلى 70%.",
  searchValue,
  onSearchChange,
  onSearchSubmit,
  categories = DEFAULT_CATEGORIES,
  activeCategory = "all",
  onSelectCategory,
  className = "",
}) {
  const [internalQuery, setInternalQuery] = useState("");
  const query = searchValue !== undefined ? searchValue : internalQuery;

  const handleInputChange = (e) => {
    const nextValue = e.target.value;
    if (onSearchChange) {
      onSearchChange(nextValue);
    } else {
      setInternalQuery(nextValue);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearchSubmit?.(query.trim());
  };

  return (
    <section className={`bg-[#eef6f8] py-8 sm:py-10 lg:py-12 ${className}`}>
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Top Split Row in RTL: Right = Badge, Title & Subtitle | Left = Search Pill */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center lg:gap-10">
          <div className="flex max-w-2xl flex-col items-start text-right">
            {badgeText && (
              <div className="mb-3.5 inline-flex items-center gap-2 rounded-full bg-[#d3eedf] px-4 py-1.5 text-xs font-extrabold text-[#245c43]">
                <LuShieldCheck
                  className="h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{badgeText}</span>
              </div>
            )}

            <SectionHeading
              titleTag="h1"
              size="lg"
              align="right"
              title={title}
              subtitle={subtitle}
              className="gap-2.5 [&>h1]:text-2xl sm:[&>h1]:text-3xl lg:[&>h1]:text-[34px] [&>p]:max-w-xl [&>p]:text-xs sm:[&>p]:text-sm"
            />
          </div>

          {/* Left Search Bar Card */}
          <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="البحث في القطع"
            className="flex w-full max-w-md items-center gap-2.5 rounded-2xl border border-border/80 bg-white p-2 shadow-xs lg:w-[400px]"
          >
            <Button
              type="submit"
              radius="rounded-xl"
              className="h-10 shrink-0 !px-5 text-xs font-extrabold"
            >
              بحث
            </Button>

            <div className="relative flex flex-1 items-center">
              <input
                type="search"
                value={query}
                onChange={handleInputChange}
                placeholder="ابحثي عن فستان، معطف، Zara Kids..."
                aria-label="ابحثي عن فستان، معطف، Zara Kids..."
                className="h-10 w-full rounded-xl border border-border/70 bg-[#fbfcfb] pr-3 pl-9 text-right text-xs font-medium text-text placeholder:text-muted/75 focus:border-primary focus:bg-white focus:outline-none"
              />
              <FiSearch
                className="pointer-events-none absolute left-3 h-4 w-4 text-muted"
                aria-hidden="true"
              />
            </div>
          </form>
        </div>

        {/* Bottom Category Filter Pills */}
        <div
          role="tablist"
          aria-label="تصنيفات المتجر الرئيسية"
          className="mt-7 flex flex-wrap items-center gap-2.5"
        >
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;

            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectCategory?.(cat.id)}
                className={`cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition-all duration-200 ${
                  isActive
                    ? "bg-[#385447] text-white shadow-xs"
                    : "border border-border/80 bg-white text-text/85 hover:border-primary/50 hover:text-primary"
                }`}
              >
                {cat.label}
                {typeof cat.count === "number" ? ` (${cat.count})` : ""}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default StoreHero;
