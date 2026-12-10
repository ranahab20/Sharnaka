import { LuBox, LuCalendarDays, LuShoppingBag } from "react-icons/lu";
import { formatPrice } from "../../lib/format";
import { lineDetail } from "../../components/shop/order-lines";

const TYPE_ICON = { PURCHASE: LuShoppingBag, RENTAL: LuCalendarDays, SUBSCRIPTION: LuBox };

// Order lines and totals in the checkout side card (Figma 822:15389).
// shippingFee: number, or a string note when it is not known yet.
function CheckoutSummary({ lines, subtotal, shippingFee, total, children }) {
  return (
    <aside aria-label="ملخص الطلب" className="rounded-[24px] border border-border bg-cream/60 p-6 lg:sticky lg:top-6">
      <h2 className="mb-5 font-title text-xl font-bold text-text">ملخص الطلب</h2>

      <ul className="divide-y divide-border">
        {lines.map((line) => {
          const Icon = TYPE_ICON[line.type] ?? LuShoppingBag;
          return (
            <li key={line.key} className="flex items-center gap-3 py-3 first:pt-0">
              <span className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-sand">
                {line.image ? (
                  <img src={line.image} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-olive">
                    <Icon className="h-7 w-7" aria-hidden="true" />
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-text">{line.title}</p>
                <p className="text-[11px] text-text/70">{lineDetail(line)}</p>
                <p className="mt-0.5 text-sm font-bold text-text">{formatPrice(line.price)}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <dl className="mt-4 space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-text/80">مجموع القطع</dt>
          <dd>{formatPrice(subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-text/80">التوصيل</dt>
          <dd className={typeof shippingFee === "number" ? "font-bold" : "text-left text-xs text-text/70"}>
            {typeof shippingFee === "number" ? (shippingFee > 0 ? formatPrice(shippingFee) : "مجاني") : shippingFee}
          </dd>
        </div>
        <div className="flex items-center justify-between pt-2">
          <dt className="font-title text-base font-bold text-text">الإجمالي النهائي</dt>
          <dd className="font-title text-2xl font-bold text-text">{formatPrice(total)}</dd>
        </div>
      </dl>

      {children && <div className="mt-5 space-y-3 border-t border-border pt-5">{children}</div>}
    </aside>
  );
}

export default CheckoutSummary;
