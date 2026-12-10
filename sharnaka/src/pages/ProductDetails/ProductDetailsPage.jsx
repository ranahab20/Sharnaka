import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { LuChevronLeft, LuHouse, LuPackageSearch } from "react-icons/lu";
import ProductDetails from "./ProductDetails";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Spinner from "../../components/Spinner";
import ProductCard2 from "../../components/ProductCard2";
import { useCatalogItem, useCatalogItems } from "../../hooks/use-catalog";
import { buyBlockReason, canRent, toCardProduct } from "../../components/shop/catalog-card";
import { useAddPurchase, useCartItemIds } from "../../components/shop/use-shop";

// Up to four AVAILABLE items from the same category, without the current one.
function RelatedItems({ item, cartItemIds, pendingId, onAdd }) {
  const { data } = useCatalogItems({ mode: "buy", category: item.category, limit: 5 });
  const related = useMemo(
    () =>
      (data?.items ?? [])
        .filter((other) => other.id !== item.id)
        .slice(0, 4)
        .map((other) => toCardProduct(other, { mode: "buy" })),
    [data, item.id],
  );

  if (related.length === 0) return null;

  return (
    <section aria-label="قطع مشابهة" className="mt-12">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="font-title text-xl font-bold text-text">قطع قد تعجبك أيضاً</h2>
        <Link to={`/products?category=${item.category}`} className="text-xs font-bold text-olive hover:underline">
          عرض المزيد
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((product) => (
          <ProductCard2
            key={product.id}
            product={product}
            inCart={cartItemIds.has(product.id)}
            isAdding={pendingId === product.id}
            onAddToCart={() => onAdd(product.id)}
          />
        ))}
      </div>
    </section>
  );
}

function ProductDetailsPage() {
  const { id } = useParams();
  const itemQuery = useCatalogItem(id);
  const cartItemIds = useCartItemIds();
  const { add, pendingId } = useAddPurchase();

  const item = itemQuery.data;

  let content;
  if (itemQuery.isLoading) {
    content = <Spinner fullPage showLabel label="جاري تحميل تفاصيل القطعة..." />;
  } else if (itemQuery.isError) {
    content =
      itemQuery.error?.response?.status === 404 ? (
        <EmptyState
          icon={LuPackageSearch}
          title="القطعة غير موجودة"
          description="ربما بيعت هذه القطعة أو أزيلت من المتجر."
          action={
            <Link to="/products" className="rounded-xl bg-olive px-5 py-2.5 text-sm font-bold text-white hover:bg-ink">
              العودة إلى المتجر
            </Link>
          }
          className="min-h-[50vh]"
        />
      ) : (
        <ErrorState error={itemQuery.error} onRetry={itemQuery.refetch} className="min-h-[50vh]" />
      );
  } else if (item) {
    content = (
      <>
        <ProductDetails
          key={item.id}
          item={item}
          canRent={canRent(item)}
          cart={{
            inCart: cartItemIds.has(item.id),
            isAdding: pendingId === item.id,
            blockReason: buyBlockReason(item),
            onAdd: () => add(item.id),
          }}
        />
        <RelatedItems item={item} cartItemIds={cartItemIds} pendingId={pendingId} onAdd={add} />
      </>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-bg2">
      <div className="mx-auto max-w-[1216px] px-4 py-8 sm:px-6 lg:px-8">
        <nav aria-label="مسار التنقل" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-bold text-text/70">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-text">
            <LuHouse className="h-3.5 w-3.5" aria-hidden="true" />
            الرئيسية
          </Link>
          <LuChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <Link to="/products" className="hover:text-text">
            متجر القطع
          </Link>
          {item && (
            <>
              <LuChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="text-text">{item.name}</span>
            </>
          )}
        </nav>
        {content}
      </div>
    </div>
  );
}

export default ProductDetailsPage;
