import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  LuCalendarPlus,
  LuChevronLeft,
  LuLeaf,
  LuRecycle,
  LuShieldCheck,
  LuShoppingBag,
  LuSparkles,
  LuTriangleAlert,
} from "react-icons/lu";
import Spinner from "../../components/Spinner";
import ErrorState from "../../components/ErrorState";
import { useCatalogItem, useCatalogItems, useItemAvailability } from "../../hooks/use-catalog";
import { useAddRentalToCart } from "../../hooks/use-cart";
import { formatPrice, imageUrl, toNumber, PLACEHOLDER_IMAGE } from "../../lib/format";
import { CONDITION_LABELS, SIZE_LABELS, getLabel } from "../../lib/labels";
import { toast } from "../../Store/toast-store";
import { canRent, toCardProduct } from "../../components/shop/catalog-card";
import { shopErrorMessage } from "../../components/shop/shop-errors";
import { useCartItemIds, useEnsureLogin } from "../../components/shop/use-shop";
import {
  AVAILABILITY_WINDOW_DAYS,
  MAX_RENTAL_DAYS,
  addDays,
  formatDay,
  isBooked,
  rangeHasBooking,
  rentalDays,
  todayDay,
} from "../../components/shop/rental-dates";
import RentCard from "../RentPage/RentCard";
import RentCalendar from "./RentCalendar";

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// 1 -> "يوم واحد", 2 -> "يومان", 3..10 -> "N أيام", 11+ -> "N يوماً".
function daysLabel(count) {
  if (count === 1) return "يوم واحد";
  if (count === 2) return "يومان";
  if (count <= 10) return `${count} أيام`;
  return `${count} يوماً`;
}

// Arabic reason why an item cannot be rented, or null when it can.
function rentBlockReason(item) {
  if (canRent(item)) return null;
  if ((toNumber(item?.rentPrice) ?? 0) <= 0) return "هذه القطعة متاحة للشراء فقط، وليست للإيجار.";
  if (item?.status === "SOLD") return "تم بيع هذه القطعة ولم تعد متاحة للإيجار.";
  return "هذه القطعة غير متاحة للحجز حالياً.";
}

function Breadcrumb({ name }) {
  return (
    <nav aria-label="مسار التنقل" className="mb-5 flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink/70">
      <Link to="/" className="hover:text-olive">
        الرئيسية
      </Link>
      <LuChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
      <Link to="/rent" className="hover:text-olive">
        تأجير المناسبات
      </Link>
      {name && (
        <>
          <LuChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="text-ink">{name}</span>
        </>
      )}
    </nav>
  );
}

function Gallery({ item }) {
  const images = item.images?.length ? item.images : [null];
  const [active, setActive] = useState(0);
  const current = images[Math.min(active, images.length - 1)];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-[22px] bg-sand-deep">
        <img
          src={current ? imageUrl(current) : PLACEHOLDER_IMAGE}
          alt={item.name}
          className="aspect-[4/3.2] w-full object-cover"
        />
        {item.brand && (
          <span className="absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-ink">
            <LuShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {item.brand}
          </span>
        )}
        {canRent(item) && (
          <span className="absolute bottom-4 left-4 rounded-full bg-olive px-3 py-1 text-[11px] font-bold text-white">
            متاح للتأجير
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
          {images.map((image, index) => (
            <button
              key={image?.id ?? index}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`عرض الصورة ${index + 1}`}
              aria-pressed={index === active}
              className={`cursor-pointer overflow-hidden rounded-2xl border-2 bg-sand-deep transition-colors ${
                index === active ? "border-olive" : "border-transparent hover:border-sand-line"
              }`}
            >
              <img src={imageUrl(image)} alt="" className="aspect-[4/3] w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function SummaryRow({ label, value, strong = false }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="text-ink/70">{label}</span>
      <span className={`text-left ${strong ? "font-extrabold text-ink" : "font-bold text-ink"}`}>{value}</span>
    </div>
  );
}

function RelatedItems({ item }) {
  const { data } = useCatalogItems({ mode: "rent", category: item.category, limit: 5 });
  const related = (data?.items ?? [])
    .filter((other) => other.id !== item.id)
    .slice(0, 4)
    .map((other) => toCardProduct(other, { mode: "rent" }));

  if (related.length === 0) return null;

  return (
    <section className="mt-14" aria-label="قطع مشابهة">
      <h2 className="mb-5 font-title text-2xl font-bold text-ink">قطع مناسبات أخرى قد تعجبك</h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((product) => (
          <RentCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

function RentProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [notice, setNotice] = useState("");

  const itemQuery = useCatalogItem(id);
  const item = itemQuery.data;
  const availabilityQuery = useItemAvailability(id, { enabled: Boolean(item) && canRent(item) });
  const booked = useMemo(() => availabilityQuery.data?.booked ?? [], [availabilityQuery.data]);

  const ensureLogin = useEnsureLogin();
  const cartIds = useCartItemIds();
  const addRental = useAddRentalToCart();

  const minDay = todayDay();
  const maxDay = addDays(minDay, AVAILABILITY_WINDOW_DAYS - 1);

  // The chosen dates live in the URL (?start=&end=), so they survive the login redirect.
  const rawStart = searchParams.get("start") ?? "";
  const rawEnd = searchParams.get("end") ?? "";
  const validDay = (day) => DAY_PATTERN.test(day) && day >= minDay && day <= maxDay && !isBooked(day, booked);
  const start = validDay(rawStart) ? rawStart : "";
  const end =
    start &&
    validDay(rawEnd) &&
    rawEnd >= start &&
    rentalDays(start, rawEnd) <= MAX_RENTAL_DAYS &&
    !rangeHasBooking(start, rawEnd, booked)
      ? rawEnd
      : "";
  const effectiveEnd = end || start;
  const days = rentalDays(start, effectiveEnd);

  const setDates = (nextStart, nextEnd) => {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (nextStart) next.set("start", nextStart);
        else next.delete("start");
        if (nextEnd) next.set("end", nextEnd);
        else next.delete("end");
        return next;
      },
      { replace: true },
    );
  };

  const handleSelect = (day) => {
    setNotice("");
    if (!start || end) {
      setDates(day, "");
      return;
    }
    if (day < start) {
      setDates(day, "");
      return;
    }
    if (rentalDays(start, day) > MAX_RENTAL_DAYS) {
      setNotice(`أقصى مدة للإيجار ${MAX_RENTAL_DAYS} يوماً. اختاري تاريخ إرجاع أقرب.`);
      return;
    }
    if (rangeHasBooking(start, day, booked)) {
      setNotice("الفترة المختارة تتضمن أياماً محجوزة. اختاري فترة لا تتقاطع مع الحجوزات.");
      return;
    }
    setDates(start, day);
  };

  if (itemQuery.isLoading) return <Spinner fullPage label="جاري تحميل القطعة..." showLabel />;

  if (itemQuery.isError || !item) {
    const notFound = itemQuery.error?.response?.status === 404 || !itemQuery.isError;
    return (
      <div dir="rtl" className="min-h-[60vh] bg-bg2 px-4 py-12">
        <div className="mx-auto max-w-lg rounded-[24px] bg-card">
          {notFound ? (
            <ErrorState title="القطعة غير موجودة" message="ربما حُذفت هذه القطعة أو تغيّر رابطها." />
          ) : (
            <ErrorState error={itemQuery.error} onRetry={itemQuery.refetch} />
          )}
          <div className="pb-8 text-center">
            <Link
              to="/rent"
              className="inline-flex items-center rounded-xl bg-olive px-5 py-2.5 text-sm font-bold text-white hover:bg-ink"
            >
              العودة إلى قطع الإيجار
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const rentPrice = toNumber(item.rentPrice) ?? 0;
  const blockReason = rentBlockReason(item);
  const inCart = cartIds.has(item.id);
  const sizeLabel = getLabel(SIZE_LABELS, item.size);
  const total = rentPrice * days;

  const handleBook = () => {
    if (!start) {
      setNotice("اختاري تاريخ الاستلام من التقويم أولاً.");
      return;
    }
    if (!ensureLogin("سجّلي الدخول أولاً لحجز القطعة.")) return;
    addRental.mutate(
      { clothingItemId: item.id, startDate: start, endDate: effectiveEnd },
      {
        onSuccess: () => {
          toast.success("تمت إضافة الحجز إلى السلة. أكملي الدفع لتأكيده.");
          navigate("/checkout");
        },
        onError: (error) => toast.error(shopErrorMessage(error)),
      },
    );
  };

  return (
    <div dir="rtl" className="min-h-screen bg-bg2 pb-16 text-ink">
      <div className="mx-auto max-w-[1216px] px-4 pt-8 sm:px-6 lg:px-8">
        <Breadcrumb name={item.name} />

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_1fr]">
          {/* Gallery and item story. Below lg the children join the page grid, so
              the booking column sits right under the photos. */}
          <div className="contents lg:flex lg:flex-col lg:gap-5">
            <div className="order-1 lg:order-none">
              <Gallery key={item.id} item={item} />
            </div>

            <div className="order-3 flex items-start gap-4 rounded-[20px] bg-rose/70 p-5 lg:order-none">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-olive text-white">
                <LuSparkles className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-title text-lg font-bold text-ink">تعقيم قبل كل حجز</h2>
                <p className="text-sm leading-7 text-ink/75">
                  تُعقّم كل قطعة بالبخار وتُفحص بعد كل إرجاع، لتصل نظيفة وآمنة لبشرة الأطفال الحساسة.
                </p>
              </div>
            </div>

            <div className="order-3 rounded-[20px] border border-sand-line bg-card p-6 lg:order-none">
              <h2 className="mb-3 font-title text-lg font-bold text-ink">عن القطعة والعناية</h2>
              <p className="text-sm leading-8 text-ink/80">
                {item.description || "قطعة مناسبات مختارة بعناية، مفحوصة ومعقمة وجاهزة لإطلالة طفلك القادمة."}
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-sand-line pt-4 text-sm sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-ink/60">المقاس</dt>
                  <dd className="font-bold">{sizeLabel}</dd>
                </div>
                <div>
                  <dt className="text-xs text-ink/60">الحالة</dt>
                  <dd className="font-bold">{getLabel(CONDITION_LABELS, item.condition)}</dd>
                </div>
                {item.brand && (
                  <div>
                    <dt className="text-xs text-ink/60">الماركة</dt>
                    <dd className="font-bold">{item.brand}</dd>
                  </div>
                )}
              </dl>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-sand-line pt-4 text-xs font-bold text-ink/75">
                <span className="flex items-center gap-1.5">
                  <LuShieldCheck className="h-4 w-4" aria-hidden="true" />
                  ضمان الجودة
                </span>
                <span className="flex items-center gap-1.5">
                  <LuRecycle className="h-4 w-4" aria-hidden="true" />
                  اقتصاد دائري
                </span>
                <span className="flex items-center gap-1.5">
                  <LuLeaf className="h-4 w-4" aria-hidden="true" />
                  تعقيم صحي
                </span>
              </div>
            </div>
          </div>

          {/* Booking column */}
          <div className="order-2 flex flex-col gap-5 lg:order-none">
            <div className="flex flex-col gap-2 text-right">
              <h1 className="font-title text-3xl font-bold leading-snug text-ink">{item.name}</h1>
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                {item.brand && <p className="text-sm text-ink/70">{item.brand}</p>}
                <p className="flex items-baseline gap-1.5">
                  <span className="font-title text-2xl font-bold text-ink">{formatPrice(rentPrice)}</span>
                  <span className="text-xs font-bold text-stone">/ لليوم</span>
                </p>
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-extrabold text-ink">مقاس القطعة:</p>
              <span className="inline-flex min-w-[140px] items-center justify-center rounded-2xl border-2 border-olive bg-sage-pale px-5 py-3 text-sm font-extrabold text-ink">
                {sizeLabel}
              </span>
            </div>

            {blockReason ? (
              <div role="alert" className="flex items-start gap-3 rounded-[20px] bg-rose p-5 text-rose-ink">
                <LuTriangleAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div className="text-sm font-bold">
                  <p>{blockReason}</p>
                  {item.status === "AVAILABLE" && (toNumber(item.salePrice) ?? 0) > 0 && (
                    <Link to={`/productdetails/${item.id}`} className="mt-2 inline-block underline">
                      عرض القطعة في المتجر
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <>
                {availabilityQuery.isLoading ? (
                  <div className="rounded-[20px] border border-sand-line bg-cream p-8">
                    <Spinner label="جاري تحميل الأيام المتاحة..." showLabel className="w-full" />
                  </div>
                ) : availabilityQuery.isError ? (
                  <div className="rounded-[20px] border border-sand-line bg-cream">
                    <ErrorState
                      title="تعذّر تحميل الأيام المتاحة"
                      error={availabilityQuery.error}
                      onRetry={availabilityQuery.refetch}
                    />
                  </div>
                ) : (
                  <RentCalendar
                    minDay={minDay}
                    maxDay={maxDay}
                    booked={booked}
                    start={start}
                    end={end}
                    onSelect={handleSelect}
                    title={days > 0 ? `فترة الإيجار (${daysLabel(days)})` : "فترة الإيجار"}
                  />
                )}

                <p className="text-xs text-ink/65">
                  {!start
                    ? "اختاري يوم الاستلام، ثم يوم الإرجاع (حتى 14 يوماً). يوم واحد يكفي إن أردتِ."
                    : !end
                      ? "اختاري يوم الإرجاع، أو احجزي ليوم واحد."
                      : "اضغطي على أي يوم لبدء اختيار جديد."}
                </p>
                {notice && (
                  <p role="alert" className="rounded-xl bg-rose px-4 py-2.5 text-xs font-bold text-rose-ink">
                    {notice}
                  </p>
                )}

                <div className="rounded-[20px] border border-sand-line bg-card p-5">
                  <h2 className="mb-4 border-b border-sand-line pb-3 font-title text-lg font-bold text-ink">
                    ملخص الحجز والتكلفة
                  </h2>
                  <div className="flex flex-col gap-2.5">
                    <SummaryRow label="القطعة:" value={item.name} strong />
                    <SummaryRow label="المقاس:" value={sizeLabel} />
                    <SummaryRow
                      label="فترة الإيجار:"
                      value={start ? `${formatDay(start)} - ${formatDay(effectiveEnd)} (${daysLabel(days)})` : "—"}
                    />
                    <SummaryRow
                      label="رسوم التأجير:"
                      value={days > 0 ? `${formatPrice(rentPrice)} × ${days}` : formatPrice(rentPrice)}
                    />
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-sand-line pt-4">
                    <span className="text-sm font-extrabold text-ink">الإجمالي الواجب دفعه:</span>
                    <span className="font-title text-2xl font-bold text-ink">{days > 0 ? formatPrice(total) : "—"}</span>
                  </div>

                  {inCart ? (
                    <Link
                      to="/cart"
                      className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-olive bg-sage-pale text-sm font-extrabold text-olive hover:bg-sand"
                    >
                      <LuShoppingBag className="h-5 w-5" aria-hidden="true" />
                      القطعة في السلة — عرض السلة
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={handleBook}
                      disabled={addRental.isPending}
                      className="mt-5 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-olive text-sm font-extrabold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {addRental.isPending ? (
                        <Spinner size="sm" label="جاري الحجز..." />
                      ) : (
                        <LuCalendarPlus className="h-5 w-5" aria-hidden="true" />
                      )}
                      احجزي الآن
                    </button>
                  )}
                  <p className="mt-3 text-center text-[11px] text-ink/60">
                    يُدفع الحجز من رصيد المحفظة في الخطوة التالية، ولا يُؤكد قبل الدفع.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        <RelatedItems item={item} />
      </div>
    </div>
  );
}

export default RentProductDetails;
