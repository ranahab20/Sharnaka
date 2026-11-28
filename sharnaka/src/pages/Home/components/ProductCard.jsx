import React, { useState } from "react";
import { CiHeart } from "react-icons/ci";
import { FaHeart, FaArrowLeft } from "react-icons/fa";
import { MdAddShoppingCart } from "react-icons/md";
import { SlCalender } from "react-icons/sl";
import Button from "../../../components/Button";

function ProductCard({
  product,
  onToggleFavorite,
  onAction,
  className = "",
}) {
  const [liked, setLiked] = useState(Boolean(product.isFavorite));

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
    e.stopPropagation();
    const nextState = !liked;
    setLiked(nextState);
    onToggleFavorite?.(id, nextState);
  };

  return (
    <article
      className={`group flex h-full flex-col justify-between rounded-[24px] border border-border/80 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md ${className}`}
    >
      <div>
        {/* Image Frame + Top-Right Heart + Bottom-Left Badges */}
        <div className="relative mb-3.5 overflow-hidden rounded-[18px] bg-[#f5f6f4]">
          <img
            src={image}
            alt={title}
            className="aspect-[4/3.4] w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />

          {/* Favorite Button */}
          <button
            type="button"
            onClick={handleHeartClick}
            aria-label="إضافة إلى المفضلة"
            className="absolute top-2.5 right-2.5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-text shadow-xs backdrop-blur-xs transition-colors hover:bg-white"
          >
            {liked ? (
              <FaHeart className="h-4 w-4 text-[#e07a5f]" aria-hidden="true" />
            ) : (
              <CiHeart className="h-5 w-5 text-text" aria-hidden="true" />
            )}
          </button>

          {/* Condition & Secondary Badges (Bottom-Left in RTL) */}
          <div className="absolute bottom-2.5 left-2.5 flex flex-col items-end gap-1.5">
            {conditionBadge && (
              <span className="rounded-full bg-[#363d3a]/90 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                {conditionBadge}
              </span>
            )}
            {secondaryBadge && (
              <span className="rounded-full bg-primary/95 px-3 py-1 text-[10px] font-bold text-white backdrop-blur-xs">
                {secondaryBadge}
              </span>
            )}
          </div>
        </div>

        {/* Brand / Material Row (Right) & Age Group (Left) */}
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-muted">
          <span className="truncate">
            {material ? `${material} · ${brand}` : brand}
          </span>
          <span className="shrink-0 font-bold text-text/80">{ageGroup}</span>
        </div>

        {/* Product Title */}
        <h3 className="font-title mb-3 line-clamp-1 text-right text-sm font-bold text-text sm:text-[15px]">
          {title}
        </h3>
      </div>

      {/* Bottom Price & Action Button Row */}
      <div className="flex items-end justify-between gap-2 pt-1">
        <div className="flex flex-col items-start text-right">
          <div className="flex items-baseline gap-1">
            <span className="font-title text-base font-bold text-text sm:text-lg">
              {price}
            </span>
            <span className="text-[11px] font-bold text-muted">{currency}</span>
          </div>

          {rentalNote ? (
            <span className="text-[11px] font-bold text-primary">
              {rentalNote}
            </span>
          ) : oldPrice ? (
            <span className="text-[11px] text-muted line-through">
              {oldPrice} {currency}
            </span>
          ) : null}
        </div>

        <Button
          type="button"
          onClick={() => onAction?.(product)}
          radius="rounded-2xl"
          aria-label={isRental ? "حجز موعد تأجير" : "إضافة إلى السلة"}
          className={`flex h-10 w-10 shrink-0 items-center justify-center !p-0 transition-transform duration-200 hover:scale-105 ${
            isRental
              ? "!border-transparent !bg-[#fce7c6] !text-[#b87d28] hover:!bg-[#f6d9a8]"
              : "!border-transparent !bg-[#e2f2ec] !text-primary hover:!bg-primary hover:!text-white"
          }`}
        >
          {isRental ? (
            <SlCalender className="h-4 w-4" aria-hidden="true" />
          ) : (
            <MdAddShoppingCart className="h-5 w-5" aria-hidden="true" />
          )}
        </Button>
      </div>
    </article>
  );
}

export function BrowseStoreButton({ label = "تصفحي آلاف القطع المتوفرة في المتجر الدائري", onClick }) {
  return (
    <div className="mt-10 flex justify-center">
      <Button
        type="button"
        variant="outline"
        color="secondary"
        onClick={onClick}
        radius="rounded-full"
        className="flex items-center gap-2.5 !border-border/90 !bg-white px-7 py-3 text-xs font-extrabold text-text shadow-xs hover:!border-primary hover:!text-primary sm:text-sm"
      >
        <span>{label}</span>
        <FaArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
      </Button>
    </div>
  );
}

export default ProductCard;