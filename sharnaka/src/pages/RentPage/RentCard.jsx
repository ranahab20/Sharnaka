import { Link } from "react-router-dom";
import { LuShieldCheck } from "react-icons/lu";
import { CURRENCY } from "../../lib/format";

// Rental card from the Figma rent list. `product` comes from
// toCardProduct(item, { mode: "rent" }); the price is per day.
function RentCard({ product }) {
  const detailsPath = `/rent/product/${product.id}`;
  const meta = [product.ageGroup, product.brand].filter(Boolean).join(" · ");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[20px] border border-border bg-card shadow-2xs transition-shadow hover:shadow-sm">
      <Link to={detailsPath} className="relative block overflow-hidden bg-sand-deep">
        <img
          src={product.image}
          alt={product.title}
          loading="lazy"
          className="aspect-[4/4.4] w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute top-3 right-3 flex flex-col items-start gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-olive">
            <span className="h-1.5 w-1.5 rounded-full bg-olive" aria-hidden="true" />
            متاح للحجز
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-olive">
            <LuShieldCheck className="h-3 w-3" aria-hidden="true" />
            معقم مخبرياً 100%
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2 p-4 text-right">
        {meta && <p className="truncate text-[11px] font-semibold text-stone">{meta}</p>}
        <h3 className="font-title line-clamp-2 min-h-[2.75rem] text-[15px] font-bold leading-snug text-ink">
          <Link to={detailsPath} className="hover:text-olive-soft">
            {product.title}
          </Link>
        </h3>

        <div className="mt-auto flex items-baseline justify-between gap-2 pt-1">
          <p className="flex items-baseline gap-1">
            <span className="font-title text-lg font-bold text-ink">{product.price}</span>
            <span className="text-[11px] font-bold text-stone">{CURRENCY}</span>
          </p>
          <span className="text-[11px] font-bold text-stone">/ لليوم</span>
        </div>

        <Link
          to={detailsPath}
          className="mt-2 inline-flex h-10 items-center justify-center rounded-xl bg-olive text-xs font-extrabold text-white transition-colors hover:bg-ink"
        >
          احجزي موعدك
        </Link>
      </div>
    </article>
  );
}

export default RentCard;
