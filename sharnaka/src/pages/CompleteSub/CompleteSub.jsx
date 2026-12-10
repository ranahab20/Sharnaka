import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  LuArrowLeft,
  LuBanknote,
  LuBox,
  LuCheck,
  LuChevronLeft,
  LuCreditCard,
  LuPlus,
  LuShieldCheck,
  LuTruck,
  LuWallet,
} from "react-icons/lu";
import Spinner from "../../components/Spinner";
import ErrorState from "../../components/ErrorState";
import { usePlans } from "../../hooks/use-catalog";
import { useChildren } from "../../hooks/use-children";
import { useProfile, useUpdateProfile } from "../../hooks/use-profile";
import { useWallet } from "../../hooks/use-wallet";
import { useSubscriptions } from "../../hooks/use-subscription";
import { useDeliveryAreas } from "../../hooks/use-delivery-areas";
import { useAddSubscriptionToCart, useCart } from "../../hooks/use-cart";
import { useConfirmCheckout, useCreateCheckout } from "../../hooks/use-checkout";
import { getCheckout, getMyCheckouts } from "../../api/checkout";
import { getCart, removeCartItem } from "../../api/cart";
import { normalizeList } from "../../api/normalize";
import { ageFromBirthDate, formatDateTime, formatPrice, toNumber } from "../../lib/format";
import { backendMessage, getErrorMessage, isInsufficientBalanceError, isPendingCheckoutError } from "../../lib/errors";
import { toast } from "../../Store/toast-store";
import CancelCheckoutButton from "../../components/shop/CancelCheckoutButton";
import { genderLabel, genderOf } from "../Account/shared/child-utils";
import WalletTopUpModal from "../Account/shared/WalletTopUpModal";
import { sortPlans } from "../SubsiciptionsPage/plan-utils";

// The only 409 wordings that may lead to carry-on or resume (see submit).
const SUBSCRIPTION_IN_CART = /^this subscription is already in your cart for this child$/i;
const SUBSCRIPTION_IN_PENDING_CHECKOUT = /^this child already has a subscription in your pending checkout$/i;
const OTHER_PLAN_IN_CART = /^your cart already has another plan for this child$/i;

const DELIVERY_TIMES =["صباحاً (9:00 - 12:00)", "ظهراً (12:00 - 4:00)", "مساءً (4:00 - 8:00)"];

const inputClass = (error) =>
  `h-11 w-full rounded-xl border bg-white px-3 text-sm text-ink focus:outline-none ${
    error ? "border-rose-ink bg-[#fff7f5] dark:bg-rose-soft" : "border-sand-line focus:border-olive"
  }`;

function Stepper() {
  const steps = [
    { label: "اختيار الباقة", done: true },
    { label: "تفاصيل الطفل والتوصيل والدفع", current: true },
    { label: "تأكيد الاشتراك" },
  ];
  return (
    <ol className="mb-8 flex flex-wrap items-center gap-3 rounded-[20px] border border-sand-line bg-sand-deep/60 px-5 py-4">
      {steps.map((step, index) => (
        <li key={step.label} className="flex flex-1 items-center gap-3">
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              step.done || step.current ? "bg-olive text-white" : "border border-sand-line bg-white text-stone"
            }`}
            aria-hidden="true"
          >
            {step.done ? <LuCheck className="h-4 w-4" /> : index + 1}
          </span>
          <span className="min-w-0">
            <span className="block text-[11px] text-stone">
              الخطوة {index + 1}
              {step.current ? " (الحالية)" : ""}
            </span>
            <span className={`block text-sm font-bold ${step.current ? "text-olive" : "text-ink"}`}>{step.label}</span>
          </span>
          {index < steps.length - 1 && <span className="hidden h-0.5 flex-1 rounded bg-sand-line md:block" aria-hidden="true" />}
        </li>
      ))}
    </ol>
  );
}

function CompleteSub() {
  const [params] = useSearchParams();
  const plansQuery = usePlans();
  const childrenQuery = useChildren();
  const profileQuery = useProfile();

  if (plansQuery.isLoading || childrenQuery.isLoading || profileQuery.isLoading) {
    return <Spinner fullPage label="جاري تجهيز صفحة الاشتراك..." showLabel />;
  }
  const failed = [plansQuery, childrenQuery, profileQuery].find((q) => q.isError);
  if (failed) {
    return <ErrorState error={failed.error} title="تعذر تحميل بيانات الاشتراك" onRetry={failed.refetch} className="min-h-[50vh]" />;
  }

  return (
    <CompleteSubForm
      key={profileQuery.data?.id ?? "form"}
      plans={sortPlans(plansQuery.data)}
      childrenList={Array.isArray(childrenQuery.data) ? childrenQuery.data : []}
      profile={profileQuery.data}
      initialPlanId={Number(params.get("planId")) || null}
      initialChildId={Number(params.get("childId")) || null}
    />
  );
}

function CompleteSubForm({ plans, childrenList, profile, initialPlanId, initialChildId }) {
  const navigate = useNavigate();
  const walletQuery = useWallet();
  const cartQuery = useCart();
  const areasQuery = useDeliveryAreas();
  const subscriptionsQuery = useSubscriptions({ page: 1, limit: 50 });
  const addToCart = useAddSubscriptionToCart();
  const createCheckout = useCreateCheckout();
  const confirmCheckout = useConfirmCheckout();
  const updateProfile = useUpdateProfile();

  const [planId, setPlanId] = useState(() => (plans.some((p) => p.id === initialPlanId) ? initialPlanId : plans[1]?.id ?? plans[0]?.id));
  // null until the parent picks one; the default is derived so a child list that
  // refetches after mount (for example right after adding a child) still selects it.
  const [pickedChildId, setChildId] = useState(null);
  const childId =
    pickedChildId ??
    (childrenList.some((c) => c.id === initialChildId) ? initialChildId : childrenList[0]?.id ?? null);
  const [governorate, setGovernorate] = useState("");
  const [areaId, setAreaId] = useState("");
  const [address, setAddress] = useState(profile?.address ?? "");
  const [phone, setPhone] = useState(profile?.phone ?? "");
  const [deliveryTime, setDeliveryTime] = useState(DELIVERY_TIMES[2]);
  const [saveAddress, setSaveAddress] = useState(!profile?.address);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [cartLink, setCartLink] = useState(false); // show "go to cart" under the error
  const [pendingNotice, setPendingNotice] = useState(null); // another pending checkout blocks this one
  const [working, setWorking] = useState(false);
  const [checkout, setCheckout] = useState(null); // pending checkout created by this page
  const [missing, setMissing] = useState(0); // amount to top up before confirming
  const [topUpOpen, setTopUpOpen] = useState(false);

  const plan = plans.find((p) => p.id === planId) ?? null;
  const child = childrenList.find((c) => c.id === childId) ?? null;
  const areas = useMemo(() => (Array.isArray(areasQuery.data) ? areasQuery.data : []), [areasQuery.data]);
  const governorates = [...new Set(areas.map((a) => a.governorate))];
  const areasInGovernorate = areas.filter((a) => a.governorate === governorate);
  const selectedArea = areas.find((a) => String(a.id) === String(areaId)) ?? null;
  const balance = Number(walletQuery.data?.walletBalance ?? profile?.walletBalance ?? 0);
  const subscriptions = subscriptionsQuery.data?.items ?? [];
  const activeFor = (id) => subscriptions.find((s) => s.childId === id && ["ACTIVE", "PAUSED"].includes(s.status));

  // Other things already in the cart are paid in the same checkout.
  const cartItems = cartQuery.data?.items ?? [];
  const otherItems = cartItems.filter(
    (item) =>
      !(
        item.type === "SUBSCRIPTION" &&
        (item.plan?.id ?? item.planId) === planId &&
        (item.child?.id ?? item.childId) === childId
      ),
  );
  const otherTotal = otherItems.reduce((sum, item) => sum + (toNumber(item.totalPrice) ?? 0), 0);
  const hasPurchase = otherItems.some((item) => item.type === "PURCHASE");
  const shippingFee = hasPurchase ? toNumber(selectedArea?.shippingFee) ?? 0 : 0;
  const estimatedTotal = checkout ? Number(checkout.total) : Number(plan?.monthlyPrice ?? 0) + otherTotal + shippingFee;

  const validate = () => {
    const next = {};
    if (!plan) next.plan = "اختاري باقة.";
    if (!child) next.child = "اختاري الطفل المستفيد أو أضيفي طفلاً جديداً.";
    if (!areaId) next.area = "اختاري المحافظة والحي.";
    if (address.trim().length < 5) next.address = "أدخلي العنوان التفصيلي.";
    if (!/^\+?\d{8,15}$/.test(phone.trim())) next.phone = "رقم الهاتف غير صالح.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  // Finds this user's open pending checkout (the backend allows one at a time).
  const findPendingCheckout = async () => {
    const { items } = normalizeList(await getMyCheckouts({ page: 1, limit: 10 }));
    const open = items.find((c) => c.status === "PENDING" && new Date(c.expiresAt) > new Date());
    return open ? getCheckout(open.id) : null;
  };

  // The pending checkout already holds this subscription, so the copy just added to the cart is not needed.
  const removeDuplicateCartItem = async () => {
    try {
      const cart = await getCart();
      const copies = (cart?.items ?? []).filter(
        (item) =>
          item.type === "SUBSCRIPTION" &&
          (item.plan?.id ?? item.planId) === planId &&
          (item.child?.id ?? item.childId) === childId,
      );
      await Promise.all(copies.map((item) => removeCartItem(item.id)));
    } catch {
      // Not critical: the parent can still remove it from the cart page.
    }
    cartQuery.refetch();
  };

  const confirm = async (target) => {
    try {
      const result = await confirmCheckout.mutateAsync(target.id);
      if (result?.expired) {
        setCheckout(null);
        setFormError("انتهت صلاحية طلب الدفع. اضغطي تأكيد الاشتراك مرة أخرى لإنشاء طلب جديد.");
        return;
      }
      toast.success("تم تفعيل اشتراكك بنجاح");
      navigate(`/confirmsub/${target.id}`, { replace: true });
    } catch (err) {
      if (isInsufficientBalanceError(err)) {
        setMissing(Math.max(1, Math.ceil(Number(target.total) - balance)));
      } else {
        setFormError(getErrorMessage(err, "تعذر تأكيد الدفع."));
      }
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setFormError("");
    setPendingNotice(null);
    setCartLink(false);
    if (!validate()) return;
    setWorking(true);
    try {
      if (checkout) {
        await confirm(checkout);
        return;
      }

      // Check the balance first so no pending checkout is left behind needlessly.
      if (balance < estimatedTotal) {
        setMissing(Math.ceil(estimatedTotal - balance));
        return;
      }

      if (saveAddress && selectedArea) {
        // The prefilled profile address may already start with the governorate.
        const detail = address.trim();
        const fullAddress = (
          detail.startsWith(selectedArea.governorate) ? detail : `${selectedArea.governorate} - ${selectedArea.area}، ${detail}`
        ).slice(0, 255);
        if (fullAddress !== profile?.address) await updateProfile.mutateAsync({ address: fullAddress }).catch(() => null);
      }

      // Only these two 409s may lead on: the same plan and child already in the
      // cart (carry on), or this child already in the pending checkout (resume it
      // if it is this exact plan). Every other error, such as another plan for
      // this child in the cart, is shown and stops here.
      let resumePending = false;
      try {
        await addToCart.mutateAsync({ planId, childId });
      } catch (err) {
        const message = backendMessage(err);
        if (SUBSCRIPTION_IN_CART.test(message)) {
          // Already in the cart from an earlier attempt: carry on with checkout.
        } else if (SUBSCRIPTION_IN_PENDING_CHECKOUT.test(message)) {
          resumePending = true;
        } else {
          if (OTHER_PLAN_IN_CART.test(message)) setCartLink(true);
          throw err;
        }
      }

      let created = null;
      if (!resumePending) {
        try {
          created = await createCheckout.mutateAsync({
            deliveryAreaId: Number(areaId),
            recipientName: profile?.name,
            deliveryPhone: phone.trim(),
            detailedAddress: address.trim(),
            preferredDeliveryTime: deliveryTime,
          });
        } catch (err) {
          if (!isPendingCheckoutError(err)) throw err;
          resumePending = true;
        }
      }

      if (resumePending) {
        const pending = await findPendingCheckout();
        if (!pending) {
          setFormError("لديك طلب سابق بانتظار الدفع لكن تعذر تحميله. حدّثي الصفحة وحاولي مجدداً.");
          return;
        }
        // Pay the open checkout only if it is this exact plan and child.
        const matches = (pending.subscriptions ?? []).some(
          (s) => (s.planId ?? s.plan?.id) === planId && (s.childId ?? s.child?.id) === childId,
        );
        if (!matches) {
          setPendingNotice(pending);
          return;
        }
        created = pending;
        await removeDuplicateCartItem();
        toast.info("لديك طلب دفع معلق لهذا الاشتراك، سنكمل الدفع عليه.");
      }
      setCheckout(created);
      await confirm(created);
    } catch (err) {
      setFormError(getErrorMessage(err, "تعذر إتمام الاشتراك، يرجى المحاولة مجدداً."));
    } finally {
      setWorking(false);
    }
  };

  const afterTopUp = async (amount) => {
    setMissing((value) => Math.max(0, value - amount));
    await walletQuery.refetch();
    if (checkout) {
      setWorking(true);
      setMissing(0);
      await confirm(checkout);
      setWorking(false);
    }
  };

  const addChildLink = `/addchild?next=${encodeURIComponent(`/completesub?planId=${planId ?? ""}`)}`;

  if (plans.length === 0) {
    return <ErrorState title="لا توجد باقات متاحة" message="عودي لاحقاً لاختيار باقة." className="min-h-[50vh]" />;
  }

  return (
    <div className="bg-bg2 py-8 sm:py-10">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <nav aria-label="مسار التنقل" className="mb-4 flex items-center gap-1.5 text-xs text-stone">
          <Link to="/" className="hover:text-olive">الرئيسية</Link>
          <LuChevronLeft className="h-3 w-3" aria-hidden="true" />
          <Link to="/sub" className="hover:text-olive">باقات الاشتراك</Link>
          <LuChevronLeft className="h-3 w-3" aria-hidden="true" />
          <span className="font-bold text-olive">إتمام الاشتراك</span>
        </nav>
        <Stepper />

        <form onSubmit={submit} noValidate className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            {/* Child */}
            <section aria-labelledby="pick-child" className="rounded-[24px] border border-sand-line bg-white p-5 sm:p-6">
              <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 id="pick-child" className="font-title text-xl font-bold text-olive">اختيار الطفل المستفيد</h2>
                  <p className="text-xs text-stone">اختاري الطفل لتخصيص المقاسات والألوان الموسمية المناسبة له</p>
                </div>
                <Link
                  to={addChildLink}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-sand-line bg-cream px-3 text-xs font-bold text-olive hover:bg-sand-deep"
                >
                  <LuPlus className="h-3.5 w-3.5" aria-hidden="true" />
                  إضافة طفل جديد
                </Link>
              </div>
              {childrenList.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-sand-line p-6 text-center">
                  <p className="mb-3 text-sm font-bold text-ink">لا يوجد أطفال في حسابك بعد</p>
                  <Link to={addChildLink} className="inline-flex h-10 items-center rounded-xl bg-olive px-4 text-sm font-bold text-white">
                    أنشئي ملف طفلك أولاً
                  </Link>
                </div>
              ) : (
                <div role="radiogroup" aria-labelledby="pick-child" className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {childrenList.map((c) => {
                    const selected = c.id === childId;
                    const active = activeFor(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setChildId(c.id);
                          setCheckout(null);
                          setErrors((prev) => ({ ...prev, child: undefined }));
                        }}
                        className={`flex cursor-pointer items-center gap-3 rounded-2xl border p-4 text-right transition-colors ${
                          selected ? "border-olive bg-sage-pale/40" : "border-sand-line bg-cream hover:bg-sand-deep/60"
                        }`}
                      >
                        <span
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl ${
                            genderOf(c) === "girl" ? "bg-peach/60" : "bg-sage-pale"
                          }`}
                          aria-hidden="true"
                        >
                          {genderOf(c) === "girl" ? "👧" : "👦"}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold text-ink">{c.name}</span>
                          <span className="block text-xs text-stone">
                            {ageFromBirthDate(c.birthDate)}
                            {genderLabel(c) ? ` · ${genderLabel(c)}` : ""} · {c.height} سم
                          </span>
                          {active && (
                            <span className="mt-1 block text-[11px] font-bold text-peach-ink">
                              مشترك حالياً في {active.plan?.name}
                            </span>
                          )}
                        </span>
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            selected ? "border-olive bg-olive text-white" : "border-sand-line bg-white"
                          }`}
                          aria-hidden="true"
                        >
                          {selected && <LuCheck className="h-3 w-3" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              {errors.child && <p className="mt-2 text-xs font-bold text-rose-ink">{errors.child}</p>}
            </section>

            {/* Plan */}
            <section aria-labelledby="plan-details" className="rounded-[24px] border border-sand-line bg-white p-5 sm:p-6">
              <h2 id="plan-details" className="font-title mb-1 text-xl font-bold text-olive">تفاصيل الباقة والدورة المختارة</h2>
              <p className="mb-4 text-xs text-stone">يمكنك تغيير الباقة قبل التأكيد</p>
              <div role="radiogroup" aria-labelledby="plan-details" className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {plans.map((p) => {
                  const selected = p.id === planId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => {
                        setPlanId(p.id);
                        setCheckout(null);
                      }}
                      className={`cursor-pointer rounded-2xl border p-4 text-right transition-colors ${
                        selected ? "border-olive bg-olive text-white" : "border-sand-line bg-cream text-ink hover:bg-sand-deep/60"
                      }`}
                    >
                      <span className="block text-sm font-bold">{p.name}</span>
                      <span className={`block text-xs ${selected ? "text-white/80" : "text-stone"}`}>
                        {p.itemsCount} قطع · {p.durationMonths} شهراً
                      </span>
                      <span className="mt-2 block font-title text-lg font-bold">{formatPrice(p.monthlyPrice)}</span>
                    </button>
                  );
                })}
              </div>
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 rounded-xl bg-cream px-4 py-3 text-xs font-bold text-olive">
                <li className="flex items-center gap-1.5"><LuBox className="h-4 w-4" aria-hidden="true" />{plan?.itemsCount} قطعة موسمية منسقة</li>
                <li className="flex items-center gap-1.5"><LuTruck className="h-4 w-4" aria-hidden="true" />توصيل واسترجاع مجاني</li>
                <li className="flex items-center gap-1.5"><LuShieldCheck className="h-4 w-4" aria-hidden="true" />تأمين بقع شامل 100%</li>
              </ul>
              <p className="mt-3 text-xs text-stone">
                الدفع شهري: تدفعين الشهر الأول الآن، والدفعات التالية من حسابك عند استحقاقها. يمكنك الإيقاف أو الإلغاء في أي وقت.
              </p>
            </section>

            {/* Delivery */}
            <section aria-labelledby="delivery" className="rounded-[24px] border border-sand-line bg-white p-5 sm:p-6">
              <h2 id="delivery" className="font-title mb-1 text-xl font-bold text-olive">عنوان التوصيل في سوريا</h2>
              <p className="mb-4 text-xs text-stone">توصيل مجاني معقم لباب المنزل عبر فريق شرنقة</p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sub-governorate" className="mb-1.5 block text-sm font-bold text-ink">المحافظة</label>
                  <select
                    id="sub-governorate"
                    value={governorate}
                    onChange={(e) => {
                      setGovernorate(e.target.value);
                      setAreaId("");
                    }}
                    className={inputClass(errors.area && !governorate)}
                    disabled={areasQuery.isLoading}
                  >
                    <option value="">{areasQuery.isLoading ? "جاري التحميل..." : "اختاري المحافظة"}</option>
                    {governorates.map((g) => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="sub-area" className="mb-1.5 block text-sm font-bold text-ink">الحي / المنطقة</label>
                  <select
                    id="sub-area"
                    value={areaId}
                    onChange={(e) => {
                      setAreaId(e.target.value);
                      setErrors((prev) => ({ ...prev, area: undefined }));
                    }}
                    disabled={!governorate}
                    className={inputClass(errors.area)}
                  >
                    <option value="">اختاري الحي</option>
                    {areasInGovernorate.map((a) => (
                      <option key={a.id} value={a.id}>{a.area}</option>
                    ))}
                  </select>
                  {errors.area && <p className="mt-1 text-xs font-bold text-rose-ink">{errors.area}</p>}
                  {areasQuery.isError && <p className="mt-1 text-xs font-bold text-rose-ink">تعذر تحميل مناطق التوصيل.</p>}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="sub-address" className="mb-1.5 block text-sm font-bold text-ink">العنوان التفصيلي</label>
                  <input
                    id="sub-address"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value);
                      setErrors((prev) => ({ ...prev, address: undefined }));
                    }}
                    placeholder="الشارع، رقم البناء، الطابق"
                    aria-invalid={Boolean(errors.address)}
                    className={inputClass(errors.address)}
                  />
                  {errors.address && <p className="mt-1 text-xs font-bold text-rose-ink">{errors.address}</p>}
                </div>
                <div>
                  <label htmlFor="sub-phone" className="mb-1.5 block text-sm font-bold text-ink">رقم الموبايل للتواصل مع المندوب</label>
                  <input
                    id="sub-phone"
                    dir="ltr"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    aria-invalid={Boolean(errors.phone)}
                    className={`${inputClass(errors.phone)} text-left`}
                  />
                  {errors.phone && <p className="mt-1 text-xs font-bold text-rose-ink">{errors.phone}</p>}
                </div>
                <div>
                  <label htmlFor="sub-time" className="mb-1.5 block text-sm font-bold text-ink">وقت التوصيل المفضل</label>
                  <select id="sub-time" value={deliveryTime} onChange={(e) => setDeliveryTime(e.target.value)} className={inputClass(false)}>
                    {DELIVERY_TIMES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <label className="mt-4 flex cursor-pointer items-center gap-2 text-xs font-bold text-ink">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="h-4 w-4 accent-olive"
                />
                حفظ هذا العنوان في حسابي لتوصيل الصناديق القادمة
              </label>
            </section>
          </div>

          {/* Summary */}
          <aside className="space-y-5 lg:col-span-4">
            <div className="rounded-[24px] border border-sand-line bg-sand-deep/60 p-5 lg:sticky lg:top-24">
              <h2 className="font-title mb-4 text-xl font-bold text-olive">ملخص الاشتراك</h2>
              <div className="mb-4 rounded-2xl bg-white p-4">
                <p className="text-sm font-bold text-ink">{plan?.name}</p>
                <p className="text-xs text-stone">
                  {child ? `للطفل ${child.name}` : "اختاري الطفل"} · {plan?.itemsCount} قطعة
                </p>
              </div>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone">قيمة الباقة (شهرياً)</dt>
                  <dd className="font-bold text-ink">{formatPrice(plan?.monthlyPrice)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone">التوصيل والتعقيم</dt>
                  <dd className="font-bold text-olive">مجاني</dd>
                </div>
                {otherItems.length > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-stone">قطع أخرى في سلتك ({otherItems.length})</dt>
                    <dd className="font-bold text-ink">{formatPrice(otherTotal)}</dd>
                  </div>
                )}
                {shippingFee > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-stone">شحن القطع المشتراة</dt>
                    <dd className="font-bold text-ink">{formatPrice(shippingFee)}</dd>
                  </div>
                )}
              </dl>
              {otherItems.length > 0 && (
                <p className="mt-2 rounded-xl bg-peach/40 px-3 py-2 text-xs font-bold text-peach-ink">
                  سلتك تحتوي على قطع أخرى، وسيتم دفعها مع الاشتراك في الطلب نفسه.
                </p>
              )}

              <div className="my-4 rounded-2xl border border-sand-line bg-white p-4">
                <p className="mb-2 text-sm font-bold text-ink">طريقة الدفع</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 rounded-xl border border-olive bg-sage-pale/40 px-3 py-2.5">
                    <LuWallet className="h-5 w-5 text-olive" aria-hidden="true" />
                    <span className="flex-1">
                      <span className="block text-sm font-bold text-ink">محفظة شرنقة</span>
                      <span className="block text-xs text-stone" data-testid="checkout-balance">الرصيد المتاح: {formatPrice(balance)}</span>
                    </span>
                    <LuCheck className="h-4 w-4 text-olive" aria-hidden="true" />
                  </div>
                  {[
                    { label: "الدفع عند الاستلام", Icon: LuBanknote },
                    { label: "بطاقة بنكية", Icon: LuCreditCard },
                  ].map(({ label, Icon }) => (
                    <div
                      key={label}
                      aria-disabled="true"
                      className="flex items-center gap-3 rounded-xl border border-sand-line px-3 py-2.5 opacity-60"
                    >
                      <Icon className="h-5 w-5 text-stone" aria-hidden="true" />
                      <span className="flex-1 text-sm font-bold text-stone">{label}</span>
                      <span className="rounded-full bg-sand-deep px-2 py-0.5 text-[10px] font-bold text-olive">قريباً</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mb-4 flex items-baseline justify-between">
                <span className="text-base font-bold text-ink">الإجمالي المستحق الآن</span>
                <span className="font-title text-2xl font-bold text-olive" data-testid="checkout-total">{formatPrice(estimatedTotal)}</span>
              </div>

              {missing > 0 && (
                <div role="alert" className="mb-4 rounded-2xl border border-peach bg-peach/30 p-4">
                  <p className="mb-1 text-sm font-bold text-peach-ink">رصيد المحفظة غير كافٍ</p>
                  <p className="mb-3 text-xs text-peach-ink">ينقصك {formatPrice(missing)} لإتمام الدفع. اشحني المحفظة ثم أكملي الاشتراك.</p>
                  <button
                    type="button"
                    onClick={() => setTopUpOpen(true)}
                    className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-olive text-sm font-bold text-white hover:bg-ink"
                  >
                    <LuWallet className="h-4 w-4" aria-hidden="true" />
                    شحن المحفظة الآن
                  </button>
                </div>
              )}

              {pendingNotice && (
                <div role="alert" className="mb-4 rounded-2xl border border-peach bg-peach/30 p-4 text-xs font-bold text-peach-ink">
                  <p className="mb-1 text-sm">لديك طلب دفع آخر غير مكتمل</p>
                  <p className="mb-3">
                    الطلب رقم #{pendingNotice.id} بقيمة {formatPrice(pendingNotice.total)} ينتظر الدفع حتى{" "}
                    {formatDateTime(pendingNotice.expiresAt)}، وهو لا يطابق هذه الباقة وهذا الطفل. أكملي دفعه، أو ألغيه
                    لتعود قطعه إلى السلة ثم أتمي الاشتراك من جديد.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      to={`/checkout?id=${pendingNotice.id}`}
                      className="inline-flex items-center rounded-xl bg-olive px-4 py-2 text-xs font-bold text-white hover:bg-ink"
                    >
                      إكمال الطلب السابق
                    </Link>
                    <CancelCheckoutButton checkoutId={pendingNotice.id} />
                  </div>
                </div>
              )}

              {formError && (
                <div role="alert" className="mb-4 rounded-xl border border-rose bg-rose-soft px-3 py-2 text-xs font-bold text-rose-ink">
                  <p>{formError}</p>
                  {cartLink && (
                    <Link to="/cart" className="mt-1 inline-block underline">
                      الذهاب إلى السلة
                    </Link>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={working || childrenList.length === 0}
                className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-olive text-sm font-bold text-white transition-colors hover:bg-ink disabled:cursor-not-allowed disabled:opacity-60"
              >
                {working ? "جاري إتمام الاشتراك..." : checkout ? "تأكيد الدفع من المحفظة" : "تأكيد وإتمام الاشتراك"}
                {!working && <LuArrowLeft className="h-4 w-4" aria-hidden="true" />}
              </button>
              <p className="mt-3 text-center text-[11px] text-stone">الإلغاء أو الإيقاف المؤقت متاح في أي وقت من حسابك</p>
            </div>
          </aside>
        </form>
      </div>

      <WalletTopUpModal
        open={topUpOpen}
        suggestedAmount={missing || undefined}
        currentBalance={balance}
        onClose={() => setTopUpOpen(false)}
        onSuccess={afterTopUp}
      />
    </div>
  );
}

export default CompleteSub;
