import { useState } from "react";
import { Link } from "react-router-dom";
import { CiHeart } from "react-icons/ci";
import { FaHeart, FaArrowLeft } from "react-icons/fa";
import { MdAddShoppingCart } from "react-icons/md";
import { SlCalender } from "react-icons/sl";
import Button from "./Button";
import Spinner from "./Spinner";

// Wraps children in a Link when `to` is set; otherwise renders them as is.
function MaybeLink({ to, className, children }) {
  if (!to) return children;
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  );
}

// Product card used on the home page and catalog lists.
// - `to`: optional path; the image and title link to it.
// - `onAction(product)`: the round action button (cart, or calendar for rentals).
// - `actionLabel`: accessible label for the action button.
// - `actionDisabled` / `actionPending`: disable the button or show a spinner.
// - `onToggleFavorite`: when given, a local-only heart is shown (nothing is saved).
function ProductCard({
  product,
  to,
  onToggleFavorite,
  onAction,
  actionLabel,
  actionDisabled = false,
  actionPending = false,
  className = "",
}) {
  const [liked, setLiked] = useState(Boolean(product?.isFavorite));

  if (!product) return null;

  const {
    id,
    image,
    title,
    brand,
    material,
    ageGroup,
    conditionBadge,
    secondaryBadge,
    price,
    oldPrice,
    currency = "ل.س",
    rentalNote,
    isRental = false,
  } = product;

  const handleHeartClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const nextState = !liked;
    setLiked(nextState);
    onToggleFavorite?.(id, nextState);
  };

  const label = actionLabel ?? (isRental ? "حجز موعد تأجير" : "إضافة إلى السلة");

  return (
    <article
      className={`group flex h-full flex-col justify-between rounded-[24px] border border-border/80 bg-card p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${className}`}
    >
      <div>
        {/* Image frame with badges */}
        <div className="relative mb-3.5 overflow-hidden rounded-[18px] bg-[#f5f6f4]">
          <MaybeLink to={to} className="block">
            <img
              src={image}
              alt={title}
              loading="lazy"
              className="aspect-[4/3.4] w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </MaybeLink>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={handleHeartClick}
              aria-label="إضافة إلى المفضلة"
              aria-pressed={liked}
              className="absolute top-2.5 left-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-text shadow-xs backdrop-blur-xs transition-colors hover:bg-white"
            >
              {liked ? (
                <FaHeart className="h-4 w-4 text-terracotta" aria-hidden="true" />
              ) : (
                <CiHeart className="h-5 w-5 text-text" aria-hidden="true" />
              )}
            </button>
          )}

          <div className="pointer-events-none absolute top-2.5 right-2.5 flex flex-col items-start gap-1.5">
            {conditionBadge && (
              <span className="rounded-full bg-cream/95 px-3 py-1 text-[10px] font-bold text-olive shadow-2xs backdrop-blur-xs">
                {conditionBadge}
              </span>
            )}
            {secondaryBadge && (
              <span className="rounded-full bg-olive/90 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                {secondaryBadge}
              </span>
            )}
          </div>
        </div>

        {/* Brand / material (right) and age group (left) */}
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-text/70">
          <span className="truncate">{material ? `${material} · ${brand}` : brand}</span>
          <span className="shrink-0 font-bold text-text/80">{ageGroup}</span>
        </div>

        <MaybeLink to={to} className="block">
          <h3 className="font-title mb-3 line-clamp-1 text-right text-sm font-bold text-text transition-colors group-hover:text-primary-deep sm:text-[15px]">
            {title}
          </h3>
        </MaybeLink>
      </div>

      {/* Price and action button */}
      <div className="flex items-end justify-between gap-2 pt-1">
        <div className="flex flex-col items-start text-right">
          <div className="flex items-baseline gap-1">
            <span className="font-title text-base font-bold text-text sm:text-lg">{price}</span>
            <span className="text-[11px] font-bold text-text/70">{currency}</span>
          </div>

          {rentalNote ? (
            <span className="text-[11px] font-bold text-primary">{rentalNote}</span>
          ) : oldPrice ? (
            <span className="text-[11px] text-text/60 line-through">
              {oldPrice} {currency}
            </span>
          ) : null}
        </div>

        {onAction && (
          <Button
            type="button"
            onClick={() => onAction(product)}
            radius="rounded-2xl"
            aria-label={label}
            title={label}
            disabled={actionDisabled || actionPending}
            aria-busy={actionPending || undefined}
            className={`flex h-10 w-10 shrink-0 items-center justify-center !p-0 transition-transform duration-200 hover:scale-105 ${
              isRental
                ? "!border-transparent !bg-peach !text-peach-ink hover:!bg-rose"
                : "!border-transparent !bg-sage-pale !text-olive hover:!bg-olive hover:!text-white"
            }`}
          >
            {actionPending ? (
              <Spinner size="sm" label="جاري الإضافة..." />
            ) : isRental ? (
              <SlCalender className="h-4 w-4" aria-hidden="true" />
            ) : (
              <MdAddShoppingCart className="h-5 w-5" aria-hidden="true" />
            )}
          </Button>
        )}
      </div>
    </article>
  );
}

// Dark pill button under product grids ("browse the store").
export function BrowseStoreButton({ label = "تصفحي آلاف القطع المتوفرة في المتجر الدائري", onClick, to }) {
  const classes =
    "flex items-center gap-2.5 rounded-full border border-border/90 bg-primary px-7 py-3 text-xs font-extrabold text-white shadow-xs transition-colors hover:bg-primary-deep sm:text-sm";

  return (
    <div className="mt-10 flex justify-center">
      {to ? (
        <Link to={to} className={classes}>
          <span>{label}</span>
          <FaArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      ) : (
        <Button type="button" variant="outline" onClick={onClick} radius="rounded-full" className={`${classes} !bg-primary`}>
          <span>{label}</span>
          <FaArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
      )}
    </div>
  );
}

export default ProductCard;
