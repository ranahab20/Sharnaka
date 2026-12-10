import { firstImageUrl, imageUrl, PLACEHOLDER_IMAGE } from "../../../lib/format";

// Square image thumbnail. `item` uses item.images[0]; `src` is an image path.
export function Thumb({ item, src, alt = "", size = "h-11 w-11", className = "" }) {
  const url = src !== undefined ? imageUrl(src) : firstImageUrl(item);
  return (
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={(event) => {
        if (event.currentTarget.src !== PLACEHOLDER_IMAGE) event.currentTarget.src = PLACEHOLDER_IMAGE;
      }}
      className={`${size} shrink-0 rounded-[10px] border border-sand bg-cream object-cover ${className}`}
    />
  );
}

// Thumbnail + title + optional second line, for table cells.
function ItemCell({ item, title, subtitle, className = "" }) {
  return (
    <div className={`flex min-w-0 items-center gap-3 ${className}`}>
      <Thumb item={item} />
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-medium text-ink">{title ?? item?.name ?? "—"}</span>
        {subtitle && <span className="truncate text-xs text-stone">{subtitle}</span>}
      </div>
    </div>
  );
}

export default ItemCell;
