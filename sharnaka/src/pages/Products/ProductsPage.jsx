import { useMemo } from "react";
import StoreHero from "./components/StoreHero";
import ProductFilterSidebar from "./components/ProductFiltersSidebar";
import ProductsGridSection from "./components/ProductsGridSection";
import { useCatalogFacets, useCatalogItems } from "../../hooks/use-catalog";
import { toCardProduct } from "../../components/shop/catalog-card";
import CollapsibleFilters from "../../components/shop/CollapsibleFilters";
import {
  countPanelFilters,
  useAddPurchase,
  useCartItemIds,
  useCatalogUrlState,
  useDebouncedUrlSearch,
} from "../../components/shop/use-shop";

const PAGE_SIZE = 9;

// Public store (mode=buy). Filters, search, sort and page live in the URL.
function ProductsPage() {
  const { filters, apiParams, update, reset, hasActiveFilters } = useCatalogUrlState({
    mode: "buy",
    limit: PAGE_SIZE,
  });
  const search = useDebouncedUrlSearch(filters.search, update);

  const itemsQuery = useCatalogItems(apiParams);
  const facetsQuery = useCatalogFacets({ mode: "buy" });
  const cartItemIds = useCartItemIds();
  const { add, pendingId } = useAddPurchase();

  const products = useMemo(
    () => (itemsQuery.data?.items ?? []).map((item) => toCardProduct(item, { mode: "buy" })),
    [itemsQuery.data],
  );

  const handleReset = () => {
    search.clear();
    reset();
  };

  return (
    <div dir="rtl" className="min-h-screen bg-bg2">
      <StoreHero
        search={search}
        categories={facetsQuery.data?.categories ?? []}
        activeCategory={filters.category}
        onSelectCategory={(category) => update({ category })}
      />

      <div className="mx-auto max-w-[1216px] px-4 pb-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <CollapsibleFilters activeCount={countPanelFilters(filters)}>
              <ProductFilterSidebar
                facets={facetsQuery.data}
                filters={filters}
                onChange={update}
                onReset={handleReset}
              />
            </CollapsibleFilters>
          </div>

          <div className="lg:col-span-9">
            <ProductsGridSection
              products={products}
              meta={itemsQuery.data?.meta}
              isLoading={itemsQuery.isLoading}
              isFetching={itemsQuery.isFetching && itemsQuery.isPlaceholderData}
              error={itemsQuery.isError && !itemsQuery.data ? itemsQuery.error : null}
              onRetry={itemsQuery.refetch}
              sort={filters.sort}
              onSortChange={(sort) => update({ sort: sort === "newest" ? "" : sort })}
              onPageChange={(page) => update({ page: page > 1 ? page : "" })}
              searchText={filters.search}
              hasActiveFilters={hasActiveFilters}
              onClearSearch={search.clear}
              onResetFilters={handleReset}
              cartItemIds={cartItemIds}
              pendingId={pendingId}
              onAddToCart={add}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductsPage;
