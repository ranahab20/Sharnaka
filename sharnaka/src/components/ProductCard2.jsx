import { Link } from "react-router-dom";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { LuCircleCheck, LuShoppingCart } from "react-icons/lu";
import Button from "./Button";
import Spinner from "./Spinner";

// Store card (Figma 822:10502, store variant).
// product: output of toCardProduct(). inCart: the item is already in the cart.
// isAdding: the add request is running. disabledReason: why it cannot be bought.
function ProductCard2({ product, onAddToCart, inCart = false, isAdding = false, disabledReason, className = "" }) {
  if (!product) return null;

  const { id, image, title, brand, sizeBadge, conditionBadge, price, currency = "ل.س" } = product;
  const detailsPath = `/productdetails/${id}`;

  return (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-[22px] border border-border/80 bg-card text-right shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${className}`}
    >
      <Link to={detailsPath} className="relative block overflow-hidden bg-[#f5f6f4]">
        <img
          src={image}
          alt={title}
          loading="lazy"
          className="aspect-[4/4.4] w-full object-cover transition-transform duration-300 group-hover:scale-103"
        />
        <div className="pointer-events-none absolute top-2.5 right-2.5 flex flex-col items-start gap-1.5">
          {conditionBadge && (
            <span className="inline-flex items-center gap-1 rounded-full bg-cream/95 px-2.5 py-1 text-[10px] font-extrabold text-olive">
              <LuCircleCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
              {conditionBadge}
            </span>
          )}
          {sizeBadge && (
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-text/80">
              {sizeBadge}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-3.5">
        <Link to={detailsPath} className="block">
          <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-text/75">
            <span className="truncate">{brand}</span>
            {sizeBadge && <span className="shrink-0">{sizeBadge}</span>}
          </div>
          <h3 className="line-clamp-1 font-title text-sm font-bold text-text transition-colors group-hover:text-primary-deep">
            {title}
          </h3>
        </Link>

        <div className="mt-auto flex items-baseline gap-1">
          <span className="font-title text-lg font-bold text-text">{price}</span>
          <span className="text-[11px] font-bold text-text">{currency}</span>
        </div>

        {inCart ? (
          <Link
            to="/cart"
            className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-olive bg-white/70 text-xs font-extrabold text-olive transition-colors hover:bg-white"
          >
            <LuShoppingCart className="h-4 w-4" aria-hidden="true" />
            في السلة · عرض السلة
          </Link>
        ) : (
          <Button
            type="button"
            onClick={() => onAddToCart?.(product)}
            disabled={isAdding || Boolean(disabledReason)}
            title={disabledReason || undefined}
            className="flex h-10 w-full items-center justify-center gap-2 !border-transparent !bg-olive px-4 text-xs font-extrabold !text-white hover:!bg-ink"
          >
            {isAdding ? (
              <Spinner size="sm" label="جاري الإضافة" />
            ) : (
              <HiOutlineShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span>{disabledReason ? "غير متاحة" : "أضيفي للسلة"}</span>
          </Button>
        )}
      </div>
    </article>
  );
}

export default ProductCard2;
