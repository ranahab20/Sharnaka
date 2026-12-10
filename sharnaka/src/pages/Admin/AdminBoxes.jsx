import { useState } from "react";
import {
  LuCalendarClock,
  LuCheck,
  LuCircleCheck,
  LuEye,
  LuPlus,
  LuRotateCcw,
  LuTruck,
  LuX,
  LuPackageCheck,
} from "react-icons/lu";
import {
  AdminButton,
  AdminTopBar,
  ConfirmDialog,
  DataTable,
  FilterBar,
  Pagination,
  StatusPill,
} from "../../components/admin";
import {
  useAdminBoxes,
  useAdminExchanges,
  useAdminPlans,
  useApproveExchange,
  useCompleteExchange,
  useDeliverBox,
  usePickupRequests,
  useRejectExchange,
  useReturnBox,
  useShipBox,
} from "../../hooks/use-admin";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { statusOptions } from "../../lib/labels";
import { ageFromBirthDate, formatDate, formatDateTime } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";
import { boxNumber, recentMonthOptions } from "./shared/admin-format";
import { Thumb } from "./shared/ItemCell";
import CreateBoxModal from "./boxes/CreateBoxModal";
import BoxDetailsModal from "./boxes/BoxDetailsModal";
import SchedulePickupModal from "./boxes/SchedulePickupModal";

const PAGE_SIZE = 10;
const MONTH_OPTIONS = recentMonthOptions();
const STATUS_OPTIONS = statusOptions("box");

// Open exchanges by old box id: PENDING (approve/reject) and APPROVED (complete).
function useOpenExchangesByBox() {
  const pending = useAdminExchanges({ status: "PENDING", limit: 100 });
  const approved = useAdminExchanges({ status: "APPROVED", limit: 100 });
  const map = new Map();
  [...(pending.data?.items ?? []), ...(approved.data?.items ?? [])].forEach((exchange) => {
    map.set(exchange.oldBoxId, exchange);
  });
  return map;
}

const OPEN_PICKUP = ["PENDING", "SCHEDULED"];

// Open pickup requests (PENDING or SCHEDULED) by box id, plus the list itself.
// The API returns them newest first, so the first open one per box wins.
function useOpenPickups() {
  const query = usePickupRequests();
  const open = (query.data?.items ?? []).filter((request) => OPEN_PICKUP.includes(request.status));
  const byBox = new Map();
  open.forEach((request) => {
    if (!byBox.has(request.boxId)) byBox.set(request.boxId, request);
  });
  return { open, byBox };
}

function PickupPill({ pickup }) {
  if (pickup.status === "SCHEDULED") {
    return <StatusPill tone="info">استلام مجدول {formatDateTime(pickup.scheduledAt)}</StatusPill>;
  }
  return <StatusPill tone="warning">طلب استلام بانتظار الجدولة</StatusPill>;
}

// Up to three item thumbnails; the placeholder only for items without images.
function BoxThumbs({ items = [] }) {
  if (items.length === 0) return <span className="text-sm text-stone">—</span>;
  const shown = items.slice(0, 3);
  return (
    <div className="flex items-center gap-1">
      {shown.map((entry) => (
        <Thumb key={entry.id} item={entry.clothingItem} alt={entry.clothingItem?.name ?? ""} size="h-9 w-9" />
      ))}
      {items.length > shown.length && (
        <span className="text-xs font-bold text-stone">+{items.length - shown.length}</span>
      )}
    </div>
  );
}

// Open pickup requests with their schedule action, above the table.
function PickupRequestsPanel({ requests, onSchedule }) {
  if (requests.length === 0) return null;
  return (
    <section aria-labelledby="pickup-requests" className="mb-4 rounded-[20px] border border-sand bg-white p-4">
      <h2 id="pickup-requests" className="mb-3 flex items-center gap-2 font-title text-lg font-bold text-olive">
        <LuTruck className="h-5 w-5" aria-hidden="true" />
        طلبات الاستلام المفتوحة ({requests.length})
      </h2>
      <ul className="flex flex-col divide-y divide-sand">
        {requests.map((request) => (
          <li key={request.id} className="flex flex-wrap items-center gap-3 py-2.5">
            <span className="font-medium text-ink" dir="ltr">
              {boxNumber(request.boxId)}
            </span>
            <span className="text-xs text-stone">طُلب في {formatDateTime(request.createdAt)}</span>
            <PickupPill pickup={request} />
            {request.status === "PENDING" && (
              <AdminButton variant="secondary" icon={LuCalendarClock} className="mr-auto !px-4 !py-2 !text-sm" onClick={() => onSchedule(request)}>
                جدولة
              </AdminButton>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

// Admin boxes (Figma 1018:1329): filters, table, row menu, "إضافة بوكس".
function AdminBoxes() {
  const [page, setPage] = useState(1);
  const [month, setMonth] = useState("");
  const [planId, setPlanId] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const [createOpen, setCreateOpen] = useState(false);
  const [detailsBox, setDetailsBox] = useState(null);
  const [pending, setPending] = useState(null); // { kind, box, exchange }

  const boxesQuery = useAdminBoxes({
    page,
    limit: PAGE_SIZE,
    month,
    planId,
    status,
    search: debouncedSearch,
  });
  const plansQuery = useAdminPlans();
  const exchangesByBox = useOpenExchangesByBox();
  const { open: openPickups, byBox: pickupByBox } = useOpenPickups();
  const [scheduleTarget, setScheduleTarget] = useState(null); // { request, key }
  const openSchedule = (request) => {
    if (request) setScheduleTarget({ request, key: Date.now() });
  };

  const shipBox = useShipBox();
  const deliverBox = useDeliverBox();
  const returnBox = useReturnBox();
  const approveExchange = useApproveExchange();
  const rejectExchange = useRejectExchange();
  const completeExchange = useCompleteExchange();

  const planOptions = (plansQuery.data?.items ?? []).map((plan) => ({
    value: String(plan.id),
    label: plan.name,
  }));

  const filterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const ACTIONS = {
    ship: {
      mutation: shipBox,
      title: "شحن البوكس",
      confirmLabel: "تأكيد الشحن",
      message: (box) => `سيتم تسجيل البوكس ${boxNumber(box.id)} كـ«في الطريق».`,
      variables: (box) => box.id,
      success: "تم تسجيل شحن البوكس.",
    },
    deliver: {
      mutation: deliverBox,
      title: "تسليم البوكس",
      confirmLabel: "تأكيد التسليم",
      message: (box) => `سيتم تسجيل البوكس ${boxNumber(box.id)} كـ«تم التسليم».`,
      variables: (box) => box.id,
      success: "تم تسجيل تسليم البوكس.",
    },
    return: {
      mutation: returnBox,
      title: "استلام البوكس",
      confirmLabel: "تأكيد الاستلام",
      message: (box) => {
        const pickup = pickupByBox.get(box.id);
        const how =
          pickup?.status === "SCHEDULED"
            ? `سيتم إكمال موعد الاستلام المجدول (${formatDateTime(pickup.scheduledAt)})`
            : pickup?.status === "PENDING"
              ? "سيتم إغلاق طلب الاستلام المفتوح من العميلة"
              : "سيتم تسجيل أن العميلة سلّمت البوكس يدوياً";
        const count = box.boxItems?.length ?? 0;
        return `${how}، ويُسجَّل البوكس ${boxNumber(box.id)} كمُرجَع. تنتقل قطعه (${count}) إلى التنظيف ولا تعود متاحة قبل إنهاء التنظيف.`;
      },
      variables: (box) => box.id,
      success: "تم استلام البوكس وإرسال قطعه إلى التنظيف.",
    },
    approveExchange: {
      mutation: approveExchange,
      title: "الموافقة على طلب الاستبدال",
      confirmLabel: "موافقة",
      message: (box, exchange) => `سبب الطلب: «${exchange?.reason ?? "—"}». هل توافقين على الاستبدال؟`,
      variables: (box, exchange) => exchange.id,
      success: "تمت الموافقة على طلب الاستبدال.",
    },
    rejectExchange: {
      mutation: rejectExchange,
      title: "رفض طلب الاستبدال",
      confirmLabel: "رفض الطلب",
      tone: "danger",
      message: (box, exchange) => `سبب الطلب: «${exchange?.reason ?? "—"}». سيتم رفض طلب الاستبدال.`,
      variables: (box, exchange) => exchange.id,
      success: "تم رفض طلب الاستبدال.",
    },
    completeExchange: {
      mutation: completeExchange,
      title: "إتمام الاستبدال",
      confirmLabel: "تم الاستبدال",
      message: () => "هل تم إرسال المقاسات البديلة للعميلة؟ سيتم إغلاق طلب الاستبدال.",
      variables: (box, exchange) => exchange.id,
      success: "تم إتمام الاستبدال.",
    },
  };

  const activeAction = pending ? ACTIONS[pending.kind] : null;

  const confirmPending = () => {
    if (!pending || !activeAction) return;
    runMutation(activeAction.mutation, activeAction.variables(pending.box, pending.exchange), {
      success: activeAction.success,
      onSuccess: () => setPending(null),
    });
  };

  const open = (kind, box) => setPending({ kind, box, exchange: exchangesByBox.get(box.id) });

  const columns = [
    { key: "id", header: "رقم البوكس", render: (box) => <span dir="ltr">{boxNumber(box.id)}</span> },
    { key: "mother", header: "اسم الأم", render: (box) => box.subscription?.user?.name ?? "—" },
    {
      key: "child",
      header: "الطفل",
      render: (box) => {
        const child = box.subscription?.child;
        if (!child) return "—";
        return `${child.name} (${ageFromBirthDate(child.birthDate)})`;
      },
    },
    { key: "plan", header: "الباقة", render: (box) => box.subscription?.plan?.name ?? "—" },
    {
      key: "items",
      header: "القطع",
      render: (box) => <BoxThumbs items={box.boxItems} />,
    },
    {
      key: "status",
      header: "الحالة",
      render: (box) => {
        const exchange = exchangesByBox.get(box.id);
        const pickup = pickupByBox.get(box.id);
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            {box.hasOpenExchange || exchange?.status === "PENDING" ? (
              <StatusPill tone="danger">مشكلة بالقياس</StatusPill>
            ) : (
              <StatusPill group="box" status={box.status} />
            )}
            {exchange?.status === "APPROVED" && <StatusPill tone="info">استبدال موافق عليه</StatusPill>}
            {pickup && <PickupPill pickup={pickup} />}
          </div>
        );
      },
    },
    {
      key: "deliveredAt",
      header: "تاريخ التسليم",
      render: (box) => formatDate(box.deliveredAt),
    },
  ];

  const rowActions = (box) => {
    const exchange = exchangesByBox.get(box.id);
    const pickup = pickupByBox.get(box.id);
    return [
      { label: "عرض القطع", icon: LuEye, onClick: () => setDetailsBox(box) },
      {
        label: "جدولة الاستلام",
        icon: LuCalendarClock,
        onClick: () => openSchedule(pickup),
        hidden: box.status !== "DELIVERED" || pickup?.status !== "PENDING",
      },
      { label: "شحن البوكس", icon: LuTruck, onClick: () => open("ship", box), hidden: box.status !== "PREPARING" },
      {
        label: "تسجيل التسليم",
        icon: LuPackageCheck,
        onClick: () => open("deliver", box),
        hidden: box.status !== "SHIPPED",
      },
      {
        label: "استلام البوكس",
        icon: LuRotateCcw,
        onClick: () => open("return", box),
        hidden: box.status !== "DELIVERED",
      },
      {
        label: "قبول الاستبدال",
        icon: LuCheck,
        onClick: () => open("approveExchange", box),
        hidden: exchange?.status !== "PENDING",
      },
      {
        label: "رفض الاستبدال",
        icon: LuX,
        danger: true,
        onClick: () => open("rejectExchange", box),
        hidden: exchange?.status !== "PENDING",
      },
      {
        label: "إتمام الاستبدال",
        icon: LuCircleCheck,
        onClick: () => open("completeExchange", box),
        hidden: exchange?.status !== "APPROVED",
      },
    ];
  };

  const items = boxesQuery.data?.items ?? [];
  const meta = boxesQuery.data?.meta;
  const filtered = Boolean(month || planId || status || debouncedSearch);

  return (
    <>
      <AdminTopBar
        title="البوكسات"
        subtitle="تابعي تجهيز وتسليم بوكسات الأطفال"
        action={
          <AdminButton icon={LuPlus} onClick={() => setCreateOpen(true)}>
            إضافة بوكس
          </AdminButton>
        }
      />

      <FilterBar
        filters={[
          { key: "month", value: month, onChange: filterChange(setMonth), options: MONTH_OPTIONS, placeholder: "كل الأشهر", label: "الشهر" },
          { key: "plan", value: planId, onChange: filterChange(setPlanId), options: planOptions, placeholder: "كل الباقات", label: "الباقة" },
          { key: "status", value: status, onChange: filterChange(setStatus), options: STATUS_OPTIONS, placeholder: "كل الحالات", label: "الحالة" },
        ]}
        search={search}
        onSearchChange={filterChange(setSearch)}
        searchPlaceholder="ابحثي برقم البوكس أو اسم الأم"
      />

      <PickupRequestsPanel requests={openPickups} onSchedule={openSchedule} />

      <DataTable
        columns={columns}
        rows={items}
        loading={boxesQuery.isLoading}
        error={boxesQuery.isError ? boxesQuery.error : null}
        onRetry={() => boxesQuery.refetch()}
        rowActions={rowActions}
        emptyTitle={filtered ? "لا توجد بوكسات مطابقة" : "لا توجد بوكسات بعد"}
        emptyDescription={filtered ? "جرّبي تغيير الفلاتر أو البحث." : "أضيفي أول بوكس لاشتراك فعّال."}
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      {createOpen && <CreateBoxModal open onClose={() => setCreateOpen(false)} />}
      <BoxDetailsModal box={detailsBox} pickup={detailsBox ? pickupByBox.get(detailsBox.id) : null} onClose={() => setDetailsBox(null)} />
      {scheduleTarget && (
        <SchedulePickupModal
          key={scheduleTarget.key}
          request={scheduleTarget.request}
          onClose={() => setScheduleTarget(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(activeAction)}
        title={activeAction?.title}
        message={activeAction ? activeAction.message(pending.box, pending.exchange) : ""}
        confirmLabel={activeAction?.confirmLabel}
        tone={activeAction?.tone}
        loading={activeAction?.mutation.isPending}
        onConfirm={confirmPending}
        onClose={() => setPending(null)}
      />
    </>
  );
}

export default AdminBoxes;
