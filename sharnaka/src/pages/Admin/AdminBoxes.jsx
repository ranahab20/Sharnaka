import { useState } from "react";
import {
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
  useRejectExchange,
  useReturnBox,
  useShipBox,
} from "../../hooks/use-admin";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { statusOptions } from "../../lib/labels";
import { ageFromBirthDate, formatDate } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";
import { boxNumber, recentMonthOptions } from "./shared/admin-format";
import CreateBoxModal from "./boxes/CreateBoxModal";
import BoxDetailsModal from "./boxes/BoxDetailsModal";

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
      title: "إرجاع البوكس",
      confirmLabel: "تأكيد الإرجاع",
      message: (box) =>
        `سيتم تسجيل إرجاع البوكس ${boxNumber(box.id)} وإرسال قطعه إلى التنظيف. يتطلب ذلك موعد استلام مجدولاً.`,
      variables: (box) => box.id,
      success: "تم تسجيل إرجاع البوكس.",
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
      key: "status",
      header: "الحالة",
      render: (box) => {
        const exchange = exchangesByBox.get(box.id);
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            {box.hasOpenExchange || exchange?.status === "PENDING" ? (
              <StatusPill tone="danger">مشكلة بالقياس</StatusPill>
            ) : (
              <StatusPill group="box" status={box.status} />
            )}
            {exchange?.status === "APPROVED" && <StatusPill tone="info">استبدال موافق عليه</StatusPill>}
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
    return [
      { label: "عرض القطع", icon: LuEye, onClick: () => setDetailsBox(box) },
      { label: "شحن البوكس", icon: LuTruck, onClick: () => open("ship", box), hidden: box.status !== "PREPARING" },
      {
        label: "تسجيل التسليم",
        icon: LuPackageCheck,
        onClick: () => open("deliver", box),
        hidden: box.status !== "SHIPPED",
      },
      {
        label: "تسجيل الإرجاع",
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
      <BoxDetailsModal box={detailsBox} onClose={() => setDetailsBox(null)} />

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
