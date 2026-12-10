import { useState } from "react";
import { LuArrowLeftRight, LuMapPin, LuPackage, LuPackageCheck, LuTruck } from "react-icons/lu";
import EmptyState from "../../../components/EmptyState";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import Modal from "../../../components/admin/Modal";
import StatusPill from "../../../components/admin/StatusPill";
import Button from "../../../components/Button";
import { useBoxShippingStatus, useConfirmBoxReceipt, useMyBoxes, useRequestPickup } from "../../../hooks/use-boxes";
import { useCancelExchange, useCreateExchange, useMyExchanges } from "../../../hooks/use-exchanges";
import { firstImageUrl, formatDate, formatDeliveryAddress, PLACEHOLDER_IMAGE } from "../../../lib/format";
import { CONDITION_LABELS, SIZE_LABELS, getLabel, statusLabel } from "../../../lib/labels";
import { getErrorMessage } from "../../../lib/errors";
import { toast } from "../../../Store/toast-store";
import { ActionButton, Card, QueryBlock, SectionTitle } from "../shared/ui";

const STEPS = [
  { status: "PREPARING", label: "تجهيز وتعقيم القطع" },
  { status: "SHIPPED", label: "في الطريق إليكِ" },
  { status: "DELIVERED", label: "مع طفلك" },
  { status: "RETURNED", label: "تم الإرجاع" },
];

const EXCHANGE_REASONS = ["المقاس أصبح صغيراً", "المقاس كبير جداً", "القطعة غير مناسبة للموسم"];

function BoxProgress({ status }) {
  const current = STEPS.findIndex((step) => step.status === status);
  return (
    <ol className="mb-4 grid grid-cols-4 gap-2" aria-label="مراحل الصندوق">
      {STEPS.map((step, index) => (
        <li key={step.status} className="text-center">
          <span
            className={`mb-1.5 block h-1.5 rounded-full ${index <= current ? "bg-olive" : "bg-sand"}`}
            aria-hidden="true"
          />
          <span className={`text-[11px] font-bold ${index === current ? "text-olive" : "text-stone"}`}>
            {step.label}
            {index === current && <span className="sr-only"> (المرحلة الحالية)</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}

function BoxCard({ box, subscription, openExchange, onConfirm, onPickup, onExchange, busy }) {
  const items = box.boxItems ?? [];
  const delivered = box.status === "DELIVERED";
  // Pickup status only matters once the box is with the family.
  const shippingQuery = useBoxShippingStatus(delivered ? box.id : null);
  const pickupRequest = shippingQuery.data?.pickupRequest;
  const pickupOpen = ["PENDING", "SCHEDULED"].includes(pickupRequest?.status);
  const canPickup = delivered && shippingQuery.isSuccess && !pickupOpen;
  const canExchange = delivered && subscription?.status === "ACTIVE" && !openExchange;

  return (
    <article className="rounded-[24px] border border-sand-line bg-white p-5" data-testid="box-card">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          {subscription?.plan?.name && (
            <span className="mb-1 inline-block rounded-full bg-peach/50 px-2.5 py-0.5 text-[11px] font-bold text-peach-ink">
              {subscription.plan.name}
            </span>
          )}
          <h3 className="font-title text-lg font-bold text-olive">
            صندوق الشهر {box.cycleNumber}
            {subscription?.child?.name ? ` · ${subscription.child.name}` : ""}
          </h3>
          <p className="text-xs text-stone">
            صندوق رقم #{box.id} · {items.length} قطعة
            {box.shippedAt ? ` · شُحن ${formatDate(box.shippedAt)}` : ""}
            {box.deliveredAt ? ` · وصل ${formatDate(box.deliveredAt)}` : ""}
            {box.returnDueAt ? ` · الإرجاع قبل ${formatDate(box.returnDueAt)}` : ""}
          </p>
        </div>
        <StatusPill group="box" status={box.status} />
      </div>

      <BoxProgress status={box.status} />

      {formatDeliveryAddress(box.deliveryAddress) && (
        <p className="mb-4 flex items-start gap-1.5 text-xs text-stone">
          <LuMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-olive" aria-hidden="true" />
          <span>
            التوصيل إلى: {formatDeliveryAddress(box.deliveryAddress)}
            {box.deliveryAddress.preferredDeliveryTime ? ` · ${box.deliveryAddress.preferredDeliveryTime}` : ""}
          </span>
        </p>
      )}

      {items.length > 0 ? (
        <ul className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {items.map(({ id, clothingItem }) => (
            <li key={id} className="overflow-hidden rounded-xl border border-sand-line bg-cream">
              <img
                src={firstImageUrl(clothingItem)}
                alt={clothingItem?.name ?? ""}
                loading="lazy"
                onError={(event) => {
                  if (event.currentTarget.src !== PLACEHOLDER_IMAGE) event.currentTarget.src = PLACEHOLDER_IMAGE;
                }}
                className="aspect-square w-full bg-sand-deep object-cover"
              />
              <div className="p-2">
                <p className="truncate text-xs font-bold text-ink" title={clothingItem?.name}>
                  {clothingItem?.name}
                </p>
                <p className="text-[10px] text-stone">
                  {getLabel(SIZE_LABELS, clothingItem?.size)} · {getLabel(CONDITION_LABELS, clothingItem?.condition)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mb-4 text-xs text-stone">فريقنا يختار قطع هذا الصندوق الآن.</p>
      )}

      {delivered && pickupRequest && (
        <p className="text-xs font-bold text-olive">
          طلب الاستلام: {statusLabel("pickup", pickupRequest.status)}
          {pickupRequest.scheduledAt ? ` · موعد المندوب ${formatDate(pickupRequest.scheduledAt)}` : ""}
        </p>
      )}
      {openExchange && (
        <p className="text-xs font-bold text-peach-ink">طلب استبدال المقاس: {statusLabel("exchange", openExchange.status)}</p>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {box.status === "SHIPPED" && (
          <ActionButton tone="solid" disabled={busy} onClick={onConfirm}>
            <LuPackageCheck className="h-4 w-4" aria-hidden="true" />
            تأكيد استلام الصندوق
          </ActionButton>
        )}
        {canPickup && (
          <ActionButton disabled={busy} onClick={onPickup}>
            <LuTruck className="h-4 w-4" aria-hidden="true" />
            طلب استلام الصندوق للإرجاع
          </ActionButton>
        )}
        {canExchange && (
          <ActionButton disabled={busy} onClick={onExchange}>
            <LuArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            طلب استبدال المقاس
          </ActionButton>
        )}
      </div>
    </article>
  );
}

function ExchangeDialog({ target, onClose }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const createExchange = useCreateExchange();

  const submit = () => {
    const text = reason.trim();
    if (!text) {
      setError("يرجى كتابة سبب الاستبدال.");
      return;
    }
    if (text.length > 500) {
      setError("السبب طويل جداً (500 حرف كحد أقصى).");
      return;
    }
    createExchange.mutate(
      { subscriptionId: target.box.subscriptionId, oldBoxId: target.box.id, reason: text },
      {
        onSuccess: () => {
          toast.success("تم إرسال طلب استبدال المقاس");
          onClose();
        },
        onError: (err) => setError(getErrorMessage(err, "تعذر إرسال الطلب.")),
      },
    );
  };

  return (
    <Modal
      open
      onClose={onClose}
      busy={createExchange.isPending}
      size="sm"
      title="طلب استبدال المقاس"
      footer={
        <>
          <Button onClick={submit} disabled={createExchange.isPending} className="h-11 px-6 text-sm font-bold">
            {createExchange.isPending ? "جاري الإرسال..." : "إرسال الطلب"}
          </Button>
          <Button variant="outline" onClick={onClose} disabled={createExchange.isPending} className="h-11 px-6 text-sm font-bold">
            إلغاء
          </Button>
        </>
      }
    >
      <p className="mb-3 text-sm text-stone">
        صندوق الشهر {target.box.cycleNumber}. سنرسل مقاساً بديلاً ونستلم القطع الحالية دون رسوم توصيل.
      </p>
      <div className="mb-3 flex flex-wrap gap-2">
        {EXCHANGE_REASONS.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => {
              setReason(preset);
              setError("");
            }}
            className="cursor-pointer rounded-full border border-sand-line bg-white px-3 py-1.5 text-xs font-bold text-olive hover:bg-cream"
          >
            {preset}
          </button>
        ))}
      </div>
      <label htmlFor="exchange-reason" className="mb-1.5 block text-sm font-bold text-ink">
        سبب الاستبدال
      </label>
      <textarea
        id="exchange-reason"
        rows={3}
        maxLength={500}
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
          setError("");
        }}
        aria-invalid={Boolean(error)}
        className={`w-full rounded-xl border px-3 py-2 text-sm focus:outline-none ${
          error ? "border-rose-ink bg-[#fff7f5] dark:bg-rose-soft" : "border-sand-line focus:border-olive"
        }`}
      />
      {error && (
        <p role="alert" className="mt-1.5 text-xs font-bold text-rose-ink">
          {error}
        </p>
      )}
    </Modal>
  );
}

// "صندوق الاشتراك الدوري": open boxes with receipt, pickup and size-exchange actions.
function ReadyBox({ subscriptions }) {
  const boxesQuery = useMyBoxes({ page: 1, limit: 50 });
  const exchangesQuery = useMyExchanges();
  const confirmReceipt = useConfirmBoxReceipt();
  const requestPickup = useRequestPickup();
  const cancelExchange = useCancelExchange();
  const [confirm, setConfirm] = useState(null); // { kind, box }
  const [exchangeTarget, setExchangeTarget] = useState(null);

  const boxes = boxesQuery.data?.items ?? [];
  const exchanges = exchangesQuery.data?.items ?? [];
  const openBoxes = boxes.filter((box) => box.status !== "RETURNED");
  const returnedCount = boxes.length - openBoxes.length;
  const subscriptionOf = (box) => subscriptions.find((sub) => sub.id === box.subscriptionId);
  const openExchangeFor = (box) =>
    exchanges.find((ex) => ex.oldBoxId === box.id && (ex.status === "PENDING" || ex.status === "APPROVED"));

  const runConfirm = () => {
    if (!confirm) return;
    const { kind, box } = confirm;
    const mutation = kind === "receipt" ? confirmReceipt : requestPickup;
    mutation.mutate(box.id, {
      onSuccess: () => {
        toast.success(kind === "receipt" ? "تم تأكيد استلام الصندوق" : "تم إرسال طلب الاستلام، سيتواصل معك المندوب");
        setConfirm(null);
      },
      onError: (err) => {
        toast.error(getErrorMessage(err, "تعذر تنفيذ الإجراء."));
        setConfirm(null);
      },
    });
  };

  return (
    <section aria-labelledby="ready-box" className="mb-10">
      <SectionTitle
        id="ready-box"
        title="صندوق الاشتراك الدوري"
        subtitle={returnedCount > 0 ? `${returnedCount} صندوق سابق تم إرجاعه` : "تابعي صندوق طفلك من التجهيز حتى الإرجاع"}
      />
      <QueryBlock query={boxesQuery} loadingLabel="جاري تحميل الصناديق..." errorTitle="تعذر تحميل الصناديق">
        {openBoxes.length === 0 ? (
          <Card>
            <EmptyState
              icon={LuPackage}
              title="لا يوجد صندوق قيد التنفيذ"
              description={
                subscriptions.some((sub) => sub.status === "ACTIVE")
                  ? "فريقنا يجهز صندوقك الأول خلال 2-3 أيام عمل. سيظهر هنا فور تجهيزه."
                  : "اشتركي في باقة لتصلك أول صناديق طفلك."
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {openBoxes.map((box) => (
              <BoxCard
                key={box.id}
                box={box}
                subscription={subscriptionOf(box)}
                openExchange={openExchangeFor(box)}
                busy={confirmReceipt.isPending || requestPickup.isPending}
                onConfirm={() => setConfirm({ kind: "receipt", box })}
                onPickup={() => setConfirm({ kind: "pickup", box })}
                onExchange={() => setExchangeTarget({ box })}
              />
            ))}
          </div>
        )}
      </QueryBlock>

      {exchanges.length > 0 && (
        <Card className="mt-5">
          <h3 className="font-title mb-3 flex items-center gap-2 text-lg font-bold text-olive">
            <LuArrowLeftRight className="h-5 w-5" aria-hidden="true" />
            طلبات استبدال المقاس
          </h3>
          <ul className="divide-y divide-sand-line">
            {exchanges.map((exchange) => (
              <li key={exchange.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-ink">
                    طلب #{exchange.id} · صندوق #{exchange.oldBoxId}
                  </p>
                  <p className="text-xs text-stone">
                    {exchange.reason} · {formatDate(exchange.createdAt)}
                  </p>
                </div>
                <StatusPill group="exchange" status={exchange.status} />
                {exchange.status === "PENDING" && (
                  <ActionButton
                    tone="danger"
                    disabled={cancelExchange.isPending}
                    onClick={() =>
                      cancelExchange.mutate(exchange.id, {
                        onSuccess: () => toast.success("تم إلغاء طلب الاستبدال"),
                        onError: (err) => toast.error(getErrorMessage(err)),
                      })
                    }
                  >
                    إلغاء الطلب
                  </ActionButton>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}

      <ConfirmDialog
        open={Boolean(confirm)}
        title={confirm?.kind === "receipt" ? "تأكيد استلام الصندوق" : "طلب استلام الصندوق"}
        message={
          confirm?.kind === "receipt"
            ? "هل وصلك الصندوق كاملاً؟ سيبدأ احتساب مدة استخدام القطع من اليوم."
            : "سيحضر المندوب لاستلام القطع من باب المنزل. تأكدي من تجهيز جميع القطع."
        }
        confirmLabel={confirm?.kind === "receipt" ? "نعم، وصلني" : "أرسلي الطلب"}
        cancelLabel="رجوع"
        loading={confirmReceipt.isPending || requestPickup.isPending}
        onConfirm={runConfirm}
        onClose={() => setConfirm(null)}
      />
      {exchangeTarget && <ExchangeDialog target={exchangeTarget} onClose={() => setExchangeTarget(null)} />}
    </section>
  );
}

export default ReadyBox;
