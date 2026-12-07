import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CiHeart } from "react-icons/ci";
import { FaHeart } from "react-icons/fa";
import { HiOutlineShoppingBag } from "react-icons/hi2";
import { LuCircleCheck } from "react-icons/lu";
import Button from "./Button";

function ProductCard2({
  product,
  onToggleFavorite,
  onAddToCart,
  className = "",
}) {
  const [liked, setLiked] = useState(Boolean(product?.isFavorite));

  if (!product) return null;

  const {
    id,
    image,
    title,
    brand,
    ageGroup,
    conditionBadge = "بحالة ممتازة كالجديد",
    sizeBadge,
    price,
    oldPrice,
    discountBadge,
    currency = "ل.س",
  } = product;

  const detailsPath = `/productdetails/${id}`;

  const handleHeartClick = (e) => {
    e.stopPropagation();
    const nextState = !liked;
    setLiked(nextState);
    onToggleFavorite?.(id, nextState);
  };

  return (
    <article
      className={`group flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-border/80 bg-white text-right shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${className}`}
    >
      <div>
        {/* Full-Bleed Image Container */}
        <div className="relative mb-3 overflow-hidden bg-[#f5f6f4]">
          <Link to={detailsPath} className="block">
            <img
              src={image}
              alt={title}
              className="aspect-[4/3.6] w-full object-cover transition-transform duration-300 group-hover:scale-103"
            />
          </Link>

          {/* Top-Left Heart Button */}
          <button
            type="button"
            onClick={handleHeartClick}
            aria-label="إضافة إلى المفضلة"
            className="absolute top-2.5 left-2.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-card/95 text-text shadow-2xs transition-transform hover:scale-105"
          >
            {liked ? (
              <FaHeart className="h-4 w-4 text-[#d96b43]" aria-hidden="true" />
            ) : (
              <CiHeart className="h-5 w-5 text-text/80" aria-hidden="true" />
            )}
          </button>

          {/* Top-Right Stacked Badges (Condition + Size/Spec) */}
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-10 flex flex-col items-end gap-1.5">
            {conditionBadge && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#dff1e6]/95 px-2.5 py-1 text-[10px] font-extrabold text-[#1f5c3e] backdrop-blur-xs">
                <LuCircleCheck
                  className="h-3 w-3 shrink-0"
                  aria-hidden="true"
                />
                <span>{conditionBadge}</span>
              </span>
            )}

            {(sizeBadge || ageGroup) && (
              <span className="inline-flex items-center rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-bold text-text/80 backdrop-blur-xs">
                {sizeBadge || ageGroup}
              </span>
            )}
          </div>
        </div>

        {/* Brand, Age Group & Title Link */}
        <Link to={detailsPath} className="block">
          <div className="mb-1 flex items-center justify-between gap-2 px-3.5 text-[11px] font-semibold">
            <span className="truncate text-muted">{brand}</span>
            {ageGroup && (
              <span className="shrink-0 font-bold text-text/75">
                {ageGroup}
              </span>
            )}
          </div>

          <h3 className="font-title mb-3 line-clamp-1 px-3.5 text-sm font-bold text-text transition-colors group-hover:text-[#1E8349]">
            {title}
          </h3>
        </Link>
      </div>

      {/* Price Block + Full-Width Add to Cart Button */}
      <div className="space-y-3 px-3.5 pb-3.5">
        <Link to={detailsPath} className="block">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1">
              <span className="font-title text-base font-bold text-text">
                {price}
              </span>
              <span className="text-[11px] font-bold text-muted">
                {currency}
              </span>
            </div>

            {discountBadge && (
              <span className="rounded-full bg-[#fdeae4] px-2.5 py-0.5 text-[10px] font-extrabold text-[#c25934]">
                {discountBadge}
              </span>
            )}
          </div>

          {oldPrice && (
            <p className="mt-0.5 text-[11px] font-medium text-muted line-through">
              {oldPrice} {currency}
            </p>
          )}
        </Link>

        <Button
          type="button"
          onClick={() => onAddToCart?.(product)}
          radius="rounded-xl"
          color="primary"
          variant="primary"
          className="flex h-10 w-full items-center justify-center gap-2 !border-transparent px-4 text-xs font-extrabold !text-white shadow-2xs transition-colors hover:!bg-[#244937]"
        >
          <HiOutlineShoppingBag
            className="h-4 w-4 shrink-0"
            aria-hidden="true"
          />
          <span>أضيفي للسلة</span>
        </Button>
      </div>
    </article>
  );
}

export default ProductCard2;
