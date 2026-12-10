import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LuShoppingBag } from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";
import ProductCard, { BrowseStoreButton } from "../../../components/ProductCard";
import Spinner from "../../../components/Spinner";
import EmptyState from "../../../components/EmptyState";
import ErrorState from "../../../components/ErrorState";
import { useCatalogItems } from "../../../hooks/use-catalog";
import { CATEGORY_LABELS } from "../../../lib/labels";
import { toCardProduct } from "../../../components/shop/catalog-card";
import { useAddPurchase, useCartItemIds } from "../../../components/shop/use-shop";

// Category tabs. Values are backend categories ("" = all).
const CATEGORY_TABS = [
  { value: "", label: "الكل" },
  { value: "newborn", label: CATEGORY_LABELS.newborn },
  { value: "girls", label: CATEGORY_LABELS.girls },
  { value: "boys", label: CATEGORY_LABELS.boys },
];

const FEATURED_LIMIT = 4;

// Home: newest items for sale from the public catalog.
function ProductsSection() {
  const [category, setCategory] = useState("");
  const query = useCatalogItems({ mode: "buy", limit: FEATURED_LIMIT, sort: "newest", category });
  const { add, pendingId } = useAddPurchase();
  const cartIds = useCartItemIds();

  const products = useMemo(
    () => (query.data?.items ?? []).map((item) => toCardProduct(item, { mode: "buy" })),
    [query.data],
  );

  const storeLink = category ? `/products?category=${category}` : "/products";

  let content;
  if (query.isLoading) {
    content = (
      <div className="flex justify-center py-16 text-primary">
        <Spinner label="جاري تحميل القطع..." showLabel />
      </div>
    );
  } else if (query.isError) {
    content = (
      <ErrorState
        error={query.error}
        title="تعذّر تحميل القطع"
        onRetry={query.refetch}
        className="rounded-3xl border border-border/80 bg-card"
      />
    );
  } else if (products.length === 0) {
    content = (
      <EmptyState
        icon={LuShoppingBag}
        title="لا توجد قطع متاحة حالياً"
        description="نضيف قطعاً جديدة باستمرار. تصفحي المتجر أو عودي لاحقاً."
        action={
          <Link
            to="/products"
            className="inline-flex items-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-primary-deep"
          >
            تصفحي المتجر
          </Link>
        }
        className="rounded-3xl border border-border/80 bg-card"
      />
    );
  } else {
    content = (
      <div
        className={`grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 ${query.isFetching ? "opacity-70" : ""}`}
      >
        {products.map((product) => {
          const inCart = cartIds.has(product.id);
          return (
            <ProductCard
              key={product.id}
              product={product}
              to={`/productdetails/${product.id}`}
              onAction={() => add(product.id)}
              actionLabel={inCart ? "القطعة موجودة في السلة" : `أضيفي ${product.title} إلى السلة`}
              actionDisabled={inCart}
              actionPending={pendingId === product.id}
            />
          );
        })}
      </div>
    );
  }

  return (
    <section className="bg-bg2 py-16 lg:py-24">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            titleTag="h2"
            size="md"
            align="right"
            eyebrow="مختارات الخزانة الحالية"
            eyebrowClass="bg-transparent text-primary px-0 py-0 text-xs font-extrabold"
            title="قطع جاهزة للتسليم الفوري"
            className="gap-1.5"
          />

          <div role="tablist" aria-label="تصنيفات القطع" className="flex flex-wrap items-center gap-2">
            {CATEGORY_TABS.map((tab) => {
              const isActive = category === tab.value;
              return (
                <button
                  key={tab.value || "all"}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setCategory(tab.value)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-primary text-white shadow-xs"
                      : "border border-border/80 bg-bg2 text-text hover:border-primary/50"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {content}

        <BrowseStoreButton to={storeLink} />
      </div>
    </section>
  );
}

export default ProductsSection;
