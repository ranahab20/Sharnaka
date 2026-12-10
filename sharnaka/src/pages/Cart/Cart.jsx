import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LuArrowLeft,
  LuBox,
  LuCalendarDays,
  LuClock,
  LuLock,
  LuShieldCheck,
  LuShoppingBag,
  LuTrash2,
  LuTruck,
  LuWallet,
} from "react-icons/lu";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Spinner from "../../components/Spinner";
import { useCart, useRemoveCartItem } from "../../hooks/use-cart";
import { useWallet } from "../../hooks/use-wallet";
import { formatPrice } from "../../lib/format";
import { CART_ITEM_TYPE_LABELS } from "../../lib/labels";
import { toast } from "../../Store/toast-store";
import { cartLines, hasPurchase, lineDetail } from "../../components/shop/order-lines";
import { shopErrorMessage } from "../../components/shop/shop-errors";
import { usePendingCheckout } from "../../components/shop/use-shop";
import CancelCheckoutButton from "../../components/shop/CancelCheckoutButton";

const TYPE_ICON = { PURCHASE: LuShoppingBag, RENTAL: LuCalendarDays, SUBSCRIPTION: LuBox };

// One cart line with an inline "remove?" confirmation (Figma 822:21306).
function CartLine({ line, onRemove, isRemoving }) {
  const [confirming, setConfirming] = useState(false);
  const Icon = TYPE_ICON[line.type] ?? LuShoppingBag;
  const detailsPath =
    line.type === "RENTAL" ? `/rent/product/${line.itemId}` : line.itemId ? `/productdetails/${line.itemId}` : null;

  const image = line.image ? (
    <img src={line.image} alt={line.title} className="h-full w-full object-cover" />
  ) : (
    <span className="flex h-full w-full items-center justify-center text-olive">
      <Icon className="h-10 w-10" aria-hidden="true" />
    </span>
  );

  return (
    <li className="flex flex-col gap-4 rounded-[24px] bg-card p-5 sm:flex-row sm:items-stretch">
      <div className="relative h-32 w-full shrink-0 overflow-hidden rounded-2xl bg-sand sm:w-32">
        {detailsPath ? (
          <Link to={detailsPath} className="block h-full">
            {image}
          </Link>
        ) : (
          image
        )}
        {line.condition && (
          <span className="absolute top-2 right-2 rounded-full bg-cream/95 px-2 py-0.5 text-[10px] font-bold text-olive">
            {line.condition}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-3">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2 text-[11px] font-bold text-text/70">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/60 px-2 py-0.5 text-olive">
              <Icon className="h-3 w-3" aria-hidden="true" />
              {CART_ITEM_TYPE_LABELS[line.type]}
            </span>
            {line.brand && <span>{line.brand}</span>}
          </div>
          <h3 className="font-title text-lg font-bold text-text">
            {detailsPath ? <Link to={detailsPath} className="hover:underline">{line.title}</Link> : line.title}
          </h3>
          <p className="mt-1 text-xs font-medium text-text/75">{lineDetail(line)}</p>
          {line.type === "RENTAL" && line.unitPrice && (
            <p className="mt-0.5 text-[11px] text-text/60">{formatPrice(line.unitPrice)} لليوم</p>
          )}
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sand-deep px-3 py-1 text-[11px] font-bold text-olive">
          <LuShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          تعقيم مخبري 100%
        </span>
      </div>

      <div className="flex flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
        <p className="font-title text-xl font-bold text-text">{formatPrice(line.price)}</p>
        {confirming ? (
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="تأكيد الإزالة">
            <button
              type="button"
              onClick={() => onRemove(line.id)}
              disabled={isRemoving}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-rose-ink px-3 py-1.5 text-xs font-bold text-white disabled:opacity-60"
            >
              {isRemoving && <Spinner size="sm" label="جاري الإزالة" />}
              تأكيد الإزالة
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={isRemoving}
              className="cursor-pointer rounded-xl border border-sand-line bg-white/60 px-3 py-1.5 text-xs font-bold text-text"
            >
              إلغاء
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-2 py-1.5 text-xs font-bold text-rose-ink transition-colors hover:bg-rose"
          >
            <LuTrash2 className="h-4 w-4" aria-hidden="true" />
            إزالة
          </button>
        )}
      </div>
    </li>
  );
}

function Cart() {
  const navigate = useNavigate();
  const cartQuery = useCart();
  const walletQuery = useWallet();
  const removeMutation = useRemoveCartItem();
  const { checkout: pendingCheckout } = usePendingCheckout();

  const lines = useMemo(() => cartLines(cartQuery.data), [cartQuery.data]);
  const total = Number(cartQuery.data?.total ?? 0);
  const walletBalance = Number(walletQuery.data?.walletBalance ?? 0);
  const needsDelivery = hasPurchase(lines);

  const handleRemove = (cartItemId) => {
    removeMutation.mutate(cartItemId, {
      onSuccess: () => toast.success("تمت إزالة القطعة من السلة."),
      onError: (error) => toast.error(shopErrorMessage(error)),
    });
  };

  let body;
  if (cartQuery.isLoading) {
    body = <Spinner fullPage showLabel label="جاري تحميل السلة..." />;
  } else if (cartQuery.isError) {
    body = <ErrorState error={cartQuery.error} onRetry={cartQuery.refetch} className="min-h-[40vh]" />;
  } else if (lines.length === 0) {
    body = (
      <div className="rounded-[28px] bg-card">
        <EmptyState
          icon={LuShoppingBag}
          title="سلتك فارغة حالياً"
          description="أضيفي قطعة من المتجر أو احجزي قطعة للإيجار لتتمكني من المتابعة."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Link to="/products" className="rounded-xl bg-olive px-5 py-2.5 text-sm font-bold text-white hover:bg-ink">
                تصفّحي المتجر
              </Link>
              <Link
                to="/rent"
                className="rounded-xl border border-olive bg-white/60 px-5 py-2.5 text-sm font-bold text-olive hover:bg-white"
              >
                تأجير المناسبات
              </Link>
            </div>
          }
          className="py-16"
        />
      </div>
    );
  } else {
    body = (
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <ul className="space-y-4 lg:col-span-8" aria-label="القطع في السلة">
          {lines.map((line) => (
            <CartLine
              key={line.key}
              line={line}
              onRemove={handleRemove}
              isRemoving={removeMutation.isPending && removeMutation.variables === line.id}
            />
          ))}

          <li className="flex items-center gap-4 rounded-[24px] bg-card p-5">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sand-deep text-olive">
              <LuWallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-bold text-text">محفظة شرنقة</p>
              <p className="text-xs text-text/75">
                الرصيد المتاح:{" "}
                <span className="font-bold text-text">
                  {walletQuery.isLoading ? "..." : formatPrice(walletBalance)}
                </span>
              </p>
              <p className="mt-0.5 text-[11px] text-text/60">يتم الدفع من رصيد المحفظة عند تأكيد الطلب.</p>
            </div>
            {!walletQuery.isLoading && walletBalance < total && (
              <span className="rounded-full bg-peach px-3 py-1 text-[11px] font-bold text-peach-ink">
                الرصيد أقل من الإجمالي
              </span>
            )}
          </li>
        </ul>

        <aside className="rounded-[28px] bg-card p-6 shadow-sm lg:sticky lg:top-6 lg:col-span-4" aria-label="ملخص الطلب">
          <h2 className="mb-5 font-title text-xl font-bold text-text">ملخص الطلب</h2>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="font-bold text-text">المجموع الفرعي ({lines.length} قطع)</dt>
              <dd className="font-bold">{formatPrice(total)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="font-bold text-text">رسوم التوصيل</dt>
              <dd className="text-left text-xs text-text/75">
                {needsDelivery ? "تُحسب حسب المنطقة عند إتمام الطلب" : "لا يوجد توصيل"}
              </dd>
            </div>
          </dl>

          <div className="my-5 flex items-center justify-between rounded-2xl bg-white/50 px-4 py-4">
            <span className="font-title text-base font-bold text-text">الإجمالي</span>
            <span className="font-title text-2xl font-bold text-text">{formatPrice(total)}</span>
          </div>

          {pendingCheckout ? (
            <div className="mb-3 rounded-2xl bg-peach px-4 py-3 text-xs font-bold text-peach-ink">
              <p>
                لديك طلب سابق رقم #{pendingCheckout.id} بانتظار الدفع. أكملي دفعه أولاً، أو ألغيه لتعود قطعه إلى
                هذه السلة.
              </p>
              <CancelCheckoutButton checkoutId={pendingCheckout.id} className="mt-2 w-full" />
            </div>
          ) : null}

          <Button
            onClick={() => navigate(pendingCheckout ? `/checkout?id=${pendingCheckout.id}` : "/checkout")}
            radius="rounded-2xl"
            className="flex h-13 w-full items-center justify-center gap-3 !border-transparent !bg-olive py-3.5 text-sm font-extrabold !text-white hover:!bg-ink"
          >
            {pendingCheckout ? "إكمال الطلب السابق" : "إتمام الطلب والشراء"}
            <LuArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Button>
          <Link to="/products" className="mt-3 block text-center text-xs font-bold text-text/80 hover:text-text">
            متابعة التسوق
          </Link>

          <ul className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-text">
            <li className="flex flex-col items-center gap-1 rounded-2xl bg-white/40 px-1 py-3">
              <LuLock className="h-4 w-4 text-olive" aria-hidden="true" />
              دفع آمن
            </li>
            <li className="flex flex-col items-center gap-1 rounded-2xl bg-white/40 px-1 py-3">
              <LuShieldCheck className="h-4 w-4 text-olive" aria-hidden="true" />
              تعقيم مخبري
            </li>
            <li className="flex flex-col items-center gap-1 rounded-2xl bg-white/40 px-1 py-3">
              <LuTruck className="h-4 w-4 text-olive" aria-hidden="true" />
              توصيل للمنزل
            </li>
          </ul>
        </aside>
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-bg2">
      <div className="mx-auto max-w-[1216px] px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="mb-1 text-xs font-bold text-text/70">
            حقيبة المشتريات المستدامة
            {lines.length > 0 && ` • ${lines.length} قطع مختارة`}
          </p>
          <h1 className="font-title text-3xl font-bold text-text">سلة التسوق</h1>
        </header>

        {pendingCheckout && lines.length === 0 && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-[24px] bg-peach px-5 py-4 text-peach-ink">
            <p className="flex items-center gap-2 text-sm font-bold">
              <LuClock className="h-5 w-5" aria-hidden="true" />
              لديك طلب رقم #{pendingCheckout.id} بانتظار الدفع بقيمة {formatPrice(pendingCheckout.total)}.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to={`/checkout?id=${pendingCheckout.id}`}
                className="rounded-xl bg-olive px-4 py-2 text-xs font-bold text-white hover:bg-ink"
              >
                إكمال الدفع
              </Link>
              <CancelCheckoutButton checkoutId={pendingCheckout.id} />
            </div>
          </div>
        )}

        {body}
      </div>
    </div>
  );
}

export default Cart;
