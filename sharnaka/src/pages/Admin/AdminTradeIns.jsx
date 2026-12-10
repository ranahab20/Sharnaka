import { useState } from "react";
import { LuCheck, LuEye, LuX } from "react-icons/lu";
import {
  AdminTopBar,
  ConfirmDialog,
  DataTable,
  FilterBar,
  Pagination,
  StatusPill,
} from "../../components/admin";
import { useAdminTradeIns, useRejectTradeIn } from "../../hooks/use-admin";
import { CONDITION_LABELS, getLabel, SIZE_LABELS, statusOptions, tradeInAttributes } from "../../lib/labels";
import { formatDate, formatPrice, toNumber } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";
import { Thumb } from "./shared/ItemCell";
import TradeInReviewModal from "./trade-ins/TradeInReviewModal";

const PAGE_SIZE = 10;
const STATUS_OPTIONS = statusOptions("tradeIn");
const OPEN_STATUSES = ["PENDING", "INSPECTING"];

// Trade-in requests ("طلبات البيع"): parents selling used clothes for wallet credit.
function AdminTradeIns() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [review, setReview] = useState(null); // { tradeIn, mode: "approve" | "view" }
  const [reviewKey, setReviewKey] = useState(0);
  const [toReject, setToReject] = useState(null);

  const tradeInsQuery = useAdminTradeIns({ page, limit: PAGE_SIZE, status });
  const rejectTradeIn = useRejectTradeIn();

  const openReview = (tradeIn, mode) => {
    setReviewKey((key) => key + 1);
    setReview({ tradeIn, mode });
  };

  const confirmReject = () => {
    if (!toReject) return;
    runMutation(rejectTradeIn, toReject.id, {
      success: "تم رفض طلب البيع.",
      onSuccess: () => setToReject(null),
    });
  };

  const columns = [
    {
      key: "images",
      header: "الصور",
      render: (tradeIn) => (
        <div className="flex items-center -space-x-3 space-x-reverse">
          {(tradeIn.images ?? []).slice(0, 3).map((image) => (
            <Thumb key={image.id} src={image.imageUrl} className="ring-2 ring-white" />
          ))}
          {(tradeIn.images ?? []).length === 0 && <Thumb item={null} />}
        </div>
      ),
    },
    {
      key: "description",
      header: "الوصف",
      className: "whitespace-normal",
      render: (tradeIn) => (
        <div className="flex w-[200px] flex-col gap-0.5">
          <span className="line-clamp-2" title={tradeIn.description}>
            {tradeIn.description || "—"}
          </span>
          {tradeInAttributes(tradeIn).length > 0 && (
            <span className="text-xs font-bold text-olive">{tradeInAttributes(tradeIn).join(" · ")}</span>
          )}
          <span className="text-xs text-stone">{formatDate(tradeIn.createdAt)}</span>
        </div>
      ),
    },
    {
      key: "size",
      header: "المقاس / الحالة",
      className: "whitespace-nowrap",
      render: (tradeIn) => (
        <div className="flex flex-col">
          <span>{getLabel(SIZE_LABELS, tradeIn.size)}</span>
          <span className="text-xs text-stone">{getLabel(CONDITION_LABELS, tradeIn.condition)}</span>
        </div>
      ),
    },
    {
      key: "customer",
      header: "العميلة",
      render: (tradeIn) => (
        <div className="flex flex-col whitespace-nowrap">
          <span>{tradeIn.user?.name ?? "—"}</span>
          {tradeIn.user?.phone && (
            <span className="text-xs text-stone" dir="ltr">
              {tradeIn.user.phone}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "credit",
      header: "الرصيد الممنوح",
      className: "whitespace-nowrap",
      render: (tradeIn) => (toNumber(tradeIn.creditValue) ? formatPrice(tradeIn.creditValue) : "—"),
    },
    { key: "status", header: "الحالة", render: (tradeIn) => <StatusPill group="tradeIn" status={tradeIn.status} /> },
  ];

  const rowActions = (tradeIn) => {
    const open = OPEN_STATUSES.includes(tradeIn.status);
    return [
      { label: "عرض التفاصيل", icon: LuEye, onClick: () => openReview(tradeIn, "view") },
      { label: "قبول وإضافة للمخزون", icon: LuCheck, onClick: () => openReview(tradeIn, "approve"), hidden: !open },
      { label: "رفض الطلب", icon: LuX, danger: true, onClick: () => setToReject(tradeIn), hidden: !open },
    ];
  };

  const items = tradeInsQuery.data?.items ?? [];
  const meta = tradeInsQuery.data?.meta;

  return (
    <>
      <AdminTopBar title="طلبات البيع" subtitle="قطع تعرضها الأمهات للبيع مقابل رصيد في المحفظة" />

      <FilterBar
        filters={[
          {
            key: "status",
            value: status,
            onChange: (value) => {
              setStatus(value);
              setPage(1);
            },
            options: STATUS_OPTIONS,
            placeholder: "كل الحالات",
            label: "الحالة",
          },
        ]}
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={tradeInsQuery.isLoading}
        error={tradeInsQuery.isError ? tradeInsQuery.error : null}
        onRetry={() => tradeInsQuery.refetch()}
        rowActions={rowActions}
        onRowClick={(tradeIn) => openReview(tradeIn, OPEN_STATUSES.includes(tradeIn.status) ? "approve" : "view")}
        emptyTitle={status ? "لا توجد طلبات بهذه الحالة" : "لا توجد طلبات بيع بعد"}
        emptyDescription={status ? "جرّبي حالة أخرى." : "تظهر هنا القطع التي تعرضها الأمهات للبيع."}
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      {review && (
        <TradeInReviewModal
          key={reviewKey}
          tradeIn={review.tradeIn}
          mode={review.mode}
          onClose={() => setReview(null)}
        />
      )}

      <ConfirmDialog
        open={Boolean(toReject)}
        title="رفض طلب البيع"
        tone="danger"
        confirmLabel="رفض الطلب"
        cancelLabel="رجوع"
        message={toReject ? `سيتم رفض طلب ${toReject.user?.name ?? "العميلة"} ولن يُضاف أي رصيد إلى محفظتها.` : ""}
        loading={rejectTradeIn.isPending}
        onConfirm={confirmReject}
        onClose={() => setToReject(null)}
      />
    </>
  );
}

export default AdminTradeIns;
