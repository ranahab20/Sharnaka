import { useState } from "react";
import { Link } from "react-router-dom";
import { LuCalendarClock, LuRecycle, LuShoppingBag } from "react-icons/lu";
import EmptyState from "../../../components/EmptyState";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import StatusPill from "../../../components/admin/StatusPill";
import { useCancelRental, useMyRentals } from "../../../hooks/use-rentals";
import { useMyPurchases } from "../../../hooks/use-purchases";
import { useMyTradeIns } from "../../../hooks/use-tradeIn";
import { firstImageUrl, formatDate, formatPrice, imageUrl, toNumber } from "../../../lib/format";
import { CONDITION_LABELS, SIZE_LABELS, getLabel, tradeInAttributes } from "../../../lib/labels";
import { getErrorMessage } from "../../../lib/errors";
import { toast } from "../../../Store/toast-store";
import { ActionButton, Card, QueryBlock, SectionTitle } from "../shared/ui";

const TABS = [
  { key: "rentals", label: "إيجاراتي", Icon: LuCalendarClock },
  { key: "purchases", label: "مشترياتي", Icon: LuShoppingBag },
  { key: "tradeIns", label: "قطع بعتها", Icon: LuRecycle },
];

function Row({ image, title, meta, children, aside }) {
  return (
    <li className="flex flex-wrap items-center gap-3 py-3">
      <img src={image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl bg-sand-deep object-cover" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-ink">{title}</p>
        <p className="text-xs text-stone">{meta}</p>
        {children}
      </div>
      <div className="flex flex-wrap items-center gap-2">{aside}</div>
    </li>
  );
}

function Rentals() {
  const query = useMyRentals({ page: 1, limit: 50 });
  const cancel = useCancelRental();
  const [target, setTarget] = useState(null);
  const items = query.data?.items ?? [];

  const cancelTarget = () => {
    if (!target) return;
    const { id } = target;
    cancel.mutate(id, {
      onSuccess: () => {
        toast.success("تم إلغاء الحجز واسترداد المبلغ إلى المحفظة");
        setTarget(null);
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, "تعذر إلغاء الحجز."));
        setTarget(null);
      },
    });
  };

  return (
    <QueryBlock query={query} loadingLabel="جاري تحميل الإيجارات..." errorTitle="تعذر تحميل الإيجارات">
      {items.length === 0 ? (
        <EmptyState
          icon={LuCalendarClock}
          title="لا توجد إيجارات بعد"
          action={
            <Link to="/rent" className="text-sm font-bold text-olive underline">
              تصفح ملابس المناسبات
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-sand-line">
          {items.map((rental) => (
            <Row
              key={rental.id}
              image={firstImageUrl(rental.clothingItem)}
              title={rental.clothingItem?.name ?? `إيجار #${rental.id}`}
              meta={`من ${formatDate(rental.startDate)} إلى ${formatDate(rental.endDate)} · ${formatPrice(rental.price)}`}
              aside={
                <>
                  <StatusPill group="rental" status={rental.status} />
                  {rental.status === "PENDING" && (
                    <ActionButton tone="danger" onClick={() => setTarget(rental)}>
                      إلغاء الحجز
                    </ActionButton>
                  )}
                </>
              }
            />
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(target)}
        title="إلغاء حجز الإيجار"
        tone="danger"
        confirmLabel="إلغاء الحجز"
        cancelLabel="رجوع"
        loading={cancel.isPending}
        message={target ? `سيتم إلغاء حجز "${target.clothingItem?.name ?? ""}" واسترداد ${formatPrice(target.price)} إلى محفظتك.` : ""}
        onConfirm={cancelTarget}
        onClose={() => setTarget(null)}
      />
    </QueryBlock>
  );
}

function Purchases() {
  const query = useMyPurchases({ page: 1, limit: 50 });
  const items = query.data?.items ?? [];
  return (
    <QueryBlock query={query} loadingLabel="جاري تحميل المشتريات..." errorTitle="تعذر تحميل المشتريات">
      {items.length === 0 ? (
        <EmptyState
          icon={LuShoppingBag}
          title="لا توجد مشتريات بعد"
          action={
            <Link to="/products" className="text-sm font-bold text-olive underline">
              تسوقي القطع المعتمدة
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-sand-line">
          {items.map((purchase) => (
            <Row
              key={purchase.id}
              image={firstImageUrl(purchase.clothingItem)}
              title={purchase.clothingItem?.name ?? `طلب #${purchase.id}`}
              meta={`طلب شراء #${purchase.id} · ${formatDate(purchase.createdAt)} · ${getLabel(SIZE_LABELS, purchase.clothingItem?.size)}`}
              aside={
                <>
                  <span className="text-sm font-bold text-ink">{formatPrice(purchase.price)}</span>
                  <StatusPill group="order" status={purchase.status} />
                </>
              }
            />
          ))}
        </ul>
      )}
    </QueryBlock>
  );
}

function TradeIns() {
  const query = useMyTradeIns();
  const items = query.data?.items ?? [];
  return (
    <QueryBlock query={query} loadingLabel="جاري تحميل طلبات البيع..." errorTitle="تعذر تحميل طلبات البيع">
      {items.length === 0 ? (
        <EmptyState
          icon={LuRecycle}
          title="لم ترسلي أي قطعة للبيع بعد"
          action={
            <Link to="/sell" className="text-sm font-bold text-olive underline">
              بيعي ملابس طفلك
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-sand-line" data-testid="tradein-list">
          {items.map((tradeIn) => {
            const credit = toNumber(tradeIn.creditValue);
            return (
              <Row
                key={tradeIn.id}
                image={imageUrl(tradeIn.images?.[0])}
                title={tradeIn.description}
                meta={[
                  `طلب #${tradeIn.id}`,
                  formatDate(tradeIn.createdAt),
                  getLabel(SIZE_LABELS, tradeIn.size),
                  getLabel(CONDITION_LABELS, tradeIn.condition),
                  ...tradeInAttributes(tradeIn),
                  `${tradeIn.images?.length ?? 0} صور`,
                ].join(" · ")}
                aside={
                  <>
                    {tradeIn.status === "APPROVED" && credit > 0 && (
                      <span className="text-sm font-bold text-olive">+{formatPrice(credit)}</span>
                    )}
                    <StatusPill group="tradeIn" status={tradeIn.status} />
                  </>
                }
              />
            );
          })}
        </ul>
      )}
    </QueryBlock>
  );
}

// Rentals, purchases and trade-ins in one tabbed card.
function OrdersSection({ initialTab = "rentals" }) {
  const [tab, setTab] = useState(TABS.some((t) => t.key === initialTab) ? initialTab : "rentals");

  return (
    <section aria-labelledby="my-orders" className="mb-10" id="orders">
      <SectionTitle id="my-orders" title="أحدث الطلبات والمشتريات" subtitle="الإيجارات والمشتريات وطلبات البيع وحالاتها" />
      <Card>
        <div role="tablist" aria-label="أنواع الطلبات" className="mb-4 flex flex-wrap gap-2">
          {TABS.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              role="tab"
              id={`orders-tab-${key}`}
              aria-selected={tab === key}
              aria-controls={`orders-panel-${key}`}
              onClick={() => setTab(key)}
              className={`inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm font-bold transition-colors ${
                tab === key ? "border-olive bg-olive text-white" : "border-sand-line bg-white text-olive hover:bg-cream"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div role="tabpanel" id={`orders-panel-${tab}`} aria-labelledby={`orders-tab-${tab}`}>
          {tab === "rentals" && <Rentals />}
          {tab === "purchases" && <Purchases />}
          {tab === "tradeIns" && <TradeIns />}
        </div>
      </Card>
    </section>
  );
}

export default OrdersSection;
