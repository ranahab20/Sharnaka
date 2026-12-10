import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { LuArrowLeft, LuCircleAlert, LuClock, LuLock, LuMapPin, LuShieldCheck, LuShoppingBag } from "react-icons/lu";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import ErrorState from "../../components/ErrorState";
import Spinner from "../../components/Spinner";
import { useCart } from "../../hooks/use-cart";
import { useCheckout, useConfirmCheckout, useCreateCheckout } from "../../hooks/use-checkout";
import { useDeliveryAreas } from "../../hooks/use-delivery-areas";
import { useWallet } from "../../hooks/use-wallet";
import { isInsufficientBalanceError } from "../../lib/errors";
import { toNumber } from "../../lib/format";
import { useAuthStore } from "../../Store/auth-store";
import { toast } from "../../Store/toast-store";
import { cartLines, checkoutLines, hasPurchase } from "../../components/shop/order-lines";
import { isPendingCheckoutError, shopErrorMessage } from "../../components/shop/shop-errors";
import { usePendingCheckout } from "../../components/shop/use-shop";
import CancelCheckoutButton from "../../components/shop/CancelCheckoutButton";
import CheckoutSummary from "./CheckoutSummary";
import DeliveryForm from "./DeliveryForm";
import { validateDelivery } from "./delivery-validation";
import PaymentSection, { TopUpPanel } from "./PaymentSection";

function PageShell({ children }) {
  return (
    <div dir="rtl" className="min-h-screen bg-bg2">
      <div className="mx-auto max-w-[1216px] px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-xs font-bold text-text/70">الخطوة الأخيرة من التسوق الآمن</p>
            <h1 className="font-title text-3xl font-bold text-text">إتمام الطلب والشراء</h1>
          </div>
          <div className="flex w-fit items-center gap-3 rounded-2xl bg-rose/70 px-4 py-2 text-xs font-bold text-text">
            <span className="flex items-center gap-1.5">
              <LuLock className="h-4 w-4" aria-hidden="true" />
              دفع آمن 100%
            </span>
            <span className="h-4 w-px bg-text/30" aria-hidden="true" />
            <span className="flex items-center gap-1.5">
              <LuShieldCheck className="h-4 w-4" aria-hidden="true" />
              تعقيم معتمد
            </span>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}

// Confirm button, insufficient-balance top-up and error text, shared by both steps.
function ConfirmBlock({ label, onConfirm, isBusy, confirmError, shortfall, onTopUpDone, error }) {
  return (
    <>
      {confirmError && isInsufficientBalanceError(confirmError) ? (
        <TopUpPanel shortfall={shortfall} onDone={onTopUpDone} />
      ) : (
        error && (
          <p role="alert" className="flex items-start gap-2 rounded-2xl bg-rose px-4 py-3 text-xs font-bold text-rose-ink">
            <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </p>
        )
      )}
      <Button
        onClick={onConfirm}
        disabled={isBusy}
        radius="rounded-2xl"
        className="flex w-full items-center justify-center gap-3 !border-transparent !bg-olive py-3.5 text-base font-extrabold !text-white hover:!bg-ink"
      >
        {isBusy ? <Spinner size="sm" label="جارٍ تأكيد الطلب..." /> : null}
        {isBusy ? "جارٍ تأكيد الطلب..." : label}
        {!isBusy && <LuArrowLeft className="h-5 w-5" aria-hidden="true" />}
      </Button>
    </>
  );
}

function CompletePurchase() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);

  const cartQuery = useCart();
  const walletQuery = useWallet();
  const areasQuery = useDeliveryAreas();
  const { checkout: pendingCheckout, isLoading: pendingLoading } = usePendingCheckout();
  const createMutation = useCreateCheckout();
  const confirmMutation = useConfirmCheckout();

  const [values, setValues] = useState(() => ({
    governorate: "",
    deliveryAreaId: "",
    detailedAddress: user?.address ?? "",
    recipientName: user?.name ?? "",
    deliveryPhone: user?.phone ?? "",
    preferredDeliveryTime: "",
  }));
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const cartItems = cartLines(cartQuery.data);
  // An existing checkout: from the URL, or the pending one when the cart is empty.
  const idParam = searchParams.get("id");
  const checkoutId =
    idParam || (!cartQuery.isLoading && cartItems.length === 0 && pendingCheckout ? String(pendingCheckout.id) : null);
  const checkoutQuery = useCheckout(checkoutId);
  const checkout = checkoutQuery.data;

  const walletBalance = Number(walletQuery.data?.walletBalance ?? 0);
  const areas = useMemo(() => areasQuery.data ?? [], [areasQuery.data]);
  const selectedArea = areas.find((area) => String(area.id) === String(values.deliveryAreaId));

  const goToSuccess = (id) => navigate(`/order-success/${id}`, { replace: true });

  const confirm = (id) => {
    confirmMutation.mutate(id, {
      onSuccess: () => {
        toast.success("تم تأكيد طلبك ودفعه من المحفظة.");
        goToSuccess(id);
      },
      onError: (error) => {
        if (!isInsufficientBalanceError(error)) toast.error(shopErrorMessage(error));
        checkoutQuery.refetch();
      },
    });
  };

  const updateValues = (changes) => {
    const next = { ...values, ...changes };
    setValues(next);
    if (submitted) setErrors(validateDelivery(next));
  };

  // ---- Step 1: cart -> create checkout -> confirm ----
  const handleCreateAndConfirm = () => {
    const needsDelivery = hasPurchase(cartItems);
    if (needsDelivery) {
      setSubmitted(true);
      const found = validateDelivery(values);
      setErrors(found);
      if (Object.keys(found).length > 0) {
        toast.error("أكملي معلومات التوصيل قبل المتابعة.");
        document.getElementById(Object.keys(found)[0])?.focus();
        return;
      }
    }
    const payload = needsDelivery
      ? {
          deliveryAreaId: Number(values.deliveryAreaId),
          recipientName: values.recipientName.trim(),
          deliveryPhone: values.deliveryPhone.replace(/[\s-]/g, ""),
          detailedAddress: values.detailedAddress.trim(),
          preferredDeliveryTime: values.preferredDeliveryTime,
        }
      : {};
    createMutation.mutate(payload, {
      onSuccess: (created) => {
        setSearchParams({ id: String(created.id) }, { replace: true });
        confirm(created.id);
      },
      onError: (error) => toast.error(shopErrorMessage(error)),
    });
  };

  // ---- Rendering ----
  if (cartQuery.isLoading || pendingLoading || (checkoutId && checkoutQuery.isLoading)) {
    return (
      <PageShell>
        <Spinner fullPage showLabel label="جاري تجهيز الطلب..." />
      </PageShell>
    );
  }

  // Step 2: an existing checkout.
  if (checkoutId) {
    if (checkoutQuery.isError) {
      return (
        <PageShell>
          <ErrorState error={checkoutQuery.error} onRetry={checkoutQuery.refetch} />
        </PageShell>
      );
    }
    if (checkout?.status === "PAID") {
      return (
        <PageShell>
          <EmptyState
            title="تم دفع هذا الطلب"
            description={`الطلب رقم #${checkout.id} مدفوع بالفعل.`}
            action={
              <Link to={`/order-success/${checkout.id}`} className="rounded-xl bg-olive px-5 py-2.5 text-sm font-bold text-white">
                عرض تفاصيل الطلب
              </Link>
            }
          />
        </PageShell>
      );
    }
    if (checkout?.status === "CANCELLED") {
      return (
        <PageShell>
          <EmptyState
            icon={LuShoppingBag}
            title="تم إلغاء هذا الطلب"
            description={`الطلب رقم #${checkout.id} ملغى، ولم يُخصم أي مبلغ من المحفظة. قطعه عادت إلى السلة.`}
            action={
              <Link to="/cart" className="rounded-xl bg-olive px-5 py-2.5 text-sm font-bold text-white">
                الذهاب إلى السلة
              </Link>
            }
          />
        </PageShell>
      );
    }
    const expired =
      checkout?.status === "EXPIRED" || Date.parse(checkout?.expiresAt) <= checkoutQuery.dataUpdatedAt;
    if (!checkout || expired) {
      return (
        <PageShell>
          <EmptyState
            icon={LuClock}
            title="انتهت صلاحية هذا الطلب"
            description="لم يتم الدفع خلال ساعة، فأُلغي الطلب وأُفرجت القطع. أضيفيها إلى السلة من جديد."
            action={
              <Link to="/products" className="rounded-xl bg-olive px-5 py-2.5 text-sm font-bold text-white">
                العودة إلى المتجر
              </Link>
            }
          />
        </PageShell>
      );
    }

    const lines = checkoutLines(checkout);
    const total = toNumber(checkout.total) ?? 0;
    const shippingFee = toNumber(checkout.shippingFee) ?? 0;
    return (
      <PageShell>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-start gap-3 rounded-[24px] bg-peach/50 p-5 text-sm text-peach-ink">
              <LuClock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p className="min-w-0 flex-1 font-bold">
                الطلب رقم #{checkout.id} محجوز لك حتى{" "}
                {new Date(checkout.expiresAt).toLocaleTimeString("ar-SY-u-nu-latn", { hour: "2-digit", minute: "2-digit" })}.
                أكّدي الدفع قبل ذلك وإلا تُلغى القطع من الطلب. تريدين تعديله؟ ألغيه لتعود قطعه إلى السلة.
              </p>
              <CancelCheckoutButton checkoutId={checkout.id} />
            </div>
            {checkout.detailedAddress && (
              <section className="rounded-[24px] border border-border bg-cream/60 p-6">
                <h2 className="mb-3 flex items-center gap-2 font-title text-xl font-bold text-text">
                  <LuMapPin className="h-5 w-5" aria-hidden="true" />
                  عنوان التوصيل
                </h2>
                <p className="text-sm text-text">
                  {[checkout.governorate, checkout.area, checkout.detailedAddress].filter(Boolean).join("، ")}
                </p>
                <p className="mt-1 text-sm text-text/75">
                  {checkout.recipientName} · <span dir="ltr">{checkout.deliveryPhone}</span>
                  {checkout.preferredDeliveryTime && ` · ${checkout.preferredDeliveryTime}`}
                </p>
              </section>
            )}
            <PaymentSection walletBalance={walletBalance} isWalletLoading={walletQuery.isLoading} total={total} />
          </div>
          <div className="lg:col-span-5">
            <CheckoutSummary lines={lines} subtotal={total - shippingFee} shippingFee={shippingFee} total={total}>
              <ConfirmBlock
                label="تأكيد الدفع وإتمام الطلب"
                onConfirm={() => confirm(checkout.id)}
                isBusy={confirmMutation.isPending}
                confirmError={confirmMutation.error}
                shortfall={total - walletBalance}
                onTopUpDone={() => confirmMutation.reset()}
                error={confirmMutation.error ? shopErrorMessage(confirmMutation.error) : null}
              />
            </CheckoutSummary>
          </div>
        </div>
      </PageShell>
    );
  }

  // Step 1: the cart.
  if (cartQuery.isError) {
    return (
      <PageShell>
        <ErrorState error={cartQuery.error} onRetry={cartQuery.refetch} />
      </PageShell>
    );
  }
  if (cartItems.length === 0) {
    return (
      <PageShell>
        <EmptyState
          icon={LuShoppingBag}
          title="سلتك فارغة حالياً"
          description="أضيفي قطعاً إلى السلة أولاً، ثم عودي لإتمام الطلب."
          action={
            <Link to="/products" className="rounded-xl bg-olive px-5 py-2.5 text-sm font-bold text-white">
              تصفّحي المتجر
            </Link>
          }
        />
      </PageShell>
    );
  }

  const needsDelivery = hasPurchase(cartItems);
  const subtotal = Number(cartQuery.data?.total ?? 0);
  const shippingFee = needsDelivery ? (selectedArea ? toNumber(selectedArea.shippingFee) ?? 0 : null) : 0;
  const total = subtotal + (shippingFee ?? 0);
  const createError = createMutation.error;

  return (
    <PageShell>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          {needsDelivery ? (
            areasQuery.isError ? (
              <ErrorState error={areasQuery.error} onRetry={areasQuery.refetch} title="تعذر تحميل مناطق التوصيل" />
            ) : areasQuery.isLoading ? (
              <Spinner fullPage label="جاري تحميل مناطق التوصيل" />
            ) : (
              <DeliveryForm
                areas={areas}
                values={values}
                errors={errors}
                onChange={updateValues}
                disabled={createMutation.isPending}
              />
            )
          ) : (
            <div className="rounded-[24px] border border-border bg-cream/60 p-6 text-sm text-text">
              <p className="font-bold">لا تحتاج هذه الطلبية إلى عنوان توصيل.</p>
              <p className="mt-1 text-text/75">نتواصل معك لترتيب استلام قطع الإيجار في موعدها.</p>
            </div>
          )}
          <PaymentSection walletBalance={walletBalance} isWalletLoading={walletQuery.isLoading} total={total} />
        </div>

        <div className="lg:col-span-5">
          <CheckoutSummary
            lines={cartItems}
            subtotal={subtotal}
            shippingFee={shippingFee ?? "اختاري المنطقة لحساب التوصيل"}
            total={total}
          >
            {createError && isPendingCheckoutError(createError) && pendingCheckout ? (
              <div className="rounded-2xl bg-peach px-4 py-3 text-xs font-bold text-peach-ink">
                <Link to={`/checkout?id=${pendingCheckout.id}`} className="block underline">
                  لديك طلب رقم #{pendingCheckout.id} بانتظار الدفع. اضغطي هنا لإكماله أولاً.
                </Link>
                <p className="mt-1">أو ألغيه لتعود قطعه إلى السلة مع القطع الحالية.</p>
                <CancelCheckoutButton checkoutId={pendingCheckout.id} className="mt-2 w-full" />
              </div>
            ) : null}
            <ConfirmBlock
              label="تأكيد وإتمام الطلب"
              onConfirm={handleCreateAndConfirm}
              isBusy={createMutation.isPending || confirmMutation.isPending}
              error={createError && !isPendingCheckoutError(createError) ? shopErrorMessage(createError) : null}
            />
            <Link to="/cart" className="block text-center text-xs font-bold text-text/80 hover:text-text">
              العودة إلى السلة
            </Link>
          </CheckoutSummary>
        </div>
      </div>
    </PageShell>
  );
}

export default CompletePurchase;
