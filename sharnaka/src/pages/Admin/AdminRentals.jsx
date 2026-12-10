import { useState } from "react";
import { LuBan, LuPlay, LuPlus, LuRotateCcw } from "react-icons/lu";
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
  useActivateRental,
  useAdminRentals,
  useCancelRentalAsAdmin,
  useReturnRental,
} from "../../hooks/use-admin";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { CATEGORY_OPTIONS, getLabel, SIZE_LABELS, statusOptions } from "../../lib/labels";
import { formatDate, formatPrice, toNumber } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";
import { rentalNumber } from "./shared/admin-format";
import ItemCell from "./shared/ItemCell";
import CreateRentalModal from "./rentals/CreateRentalModal";

const PAGE_SIZE = 10;
const STATUS_OPTIONS = statusOptions("rental");

function cancelMessage(rental) {
  const paidOnline = Boolean(rental.checkoutId);
  return (
    <div className="flex flex-col gap-3 text-[15px] leading-relaxed text-stone">
      <p>
        سيتم إلغاء الحجز {rentalNumber(rental.id)} للقطعة «{rental.clothingItem?.name ?? "—"}» وإعادة القطعة
        إلى المتاح.
      </p>
      {paidOnline ? (
        <p className="rounded-xl bg-sage-pale px-4 py-3 font-bold text-olive">
          سيتم إرجاع {formatPrice(rental.price)} إلى محفظة {rental.user?.name ?? "العميلة"}.
        </p>
      ) : (
        <p className="rounded-xl bg-cream px-4 py-3 font-bold text-olive">
          لا يوجد استرداد إلى المحفظة: هذا الحجز يُدفع في المتجر.
        </p>
      )}
    </div>
  );
}

// Admin rentals (Figma 1018:1561): occasion rentals with filters, actions and the create modal.
function AdminRentals() {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const [createOpen, setCreateOpen] = useState(false);
  const [pending, setPending] = useState(null); // { kind, rental }

  const rentalsQuery = useAdminRentals({
    page,
    limit: PAGE_SIZE,
    category,
    status,
    search: debouncedSearch,
  });
  const activateRental = useActivateRental();
  const returnRental = useReturnRental();
  const cancelRental = useCancelRentalAsAdmin();

  const filterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const ACTIONS = {
    activate: {
      mutation: activateRental,
      title: "تسليم القطعة للعميلة",
      confirmLabel: "تأكيد التسليم",
      message: (rental) =>
        `سيتم نقل الحجز ${rentalNumber(rental.id)} إلى «مع العميلة» وتسجيل القطعة «${rental.clothingItem?.name ?? ""}» كمؤجرة.`,
      success: "تم تسليم القطعة للعميلة.",
    },
    return: {
      mutation: returnRental,
      title: "تسجيل إرجاع القطعة",
      confirmLabel: "تأكيد الإرجاع",
      message: (rental) =>
        `سيتم تسجيل إرجاع الحجز ${rentalNumber(rental.id)} وإرسال القطعة «${rental.clothingItem?.name ?? ""}» إلى التنظيف.`,
      success: "تم تسجيل الإرجاع وإرسال القطعة إلى التنظيف.",
    },
    cancel: {
      mutation: cancelRental,
      title: "إلغاء الحجز",
      confirmLabel: "إلغاء الحجز",
      tone: "danger",
      message: cancelMessage,
      success: "تم إلغاء الحجز.",
    },
  };

  const activeAction = pending ? ACTIONS[pending.kind] : null;

  const confirmPending = () => {
    if (!activeAction) return;
    runMutation(activeAction.mutation, pending.rental.id, {
      success: activeAction.success,
      onSuccess: () => setPending(null),
    });
  };

  const columns = [
    { key: "id", header: "رقم الحجز", render: (rental) => rentalNumber(rental.id) },
    {
      key: "item",
      header: "القطعة",
      render: (rental) => (
        <ItemCell
          item={rental.clothingItem}
          subtitle={getLabel(SIZE_LABELS, rental.clothingItem?.size)}
          className="max-w-[220px]"
        />
      ),
    },
    {
      key: "mother",
      header: "اسم الأم",
      render: (rental) => (
        <div className="flex max-w-[170px] flex-col">
          <span>{rental.user?.name ?? "—"}</span>
          {rental.notes && (
            <span className="truncate text-xs text-stone" title={rental.notes}>
              {rental.notes}
            </span>
          )}
        </div>
      ),
    },
    { key: "startDate", header: "من", render: (rental) => formatDate(rental.startDate) },
    { key: "endDate", header: "إلى", render: (rental) => formatDate(rental.endDate) },
    {
      key: "price",
      header: "المبلغ",
      className: "whitespace-nowrap",
      render: (rental) => (toNumber(rental.price) ? formatPrice(rental.price) : "—"),
    },
    { key: "status", header: "الحالة", render: (rental) => <StatusPill group="rental" status={rental.status} /> },
  ];

  const rowActions = (rental) => [
    {
      label: "تسليم للعميلة",
      icon: LuPlay,
      onClick: () => setPending({ kind: "activate", rental }),
      hidden: rental.status !== "PENDING",
    },
    {
      label: "تسجيل الإرجاع",
      icon: LuRotateCcw,
      onClick: () => setPending({ kind: "return", rental }),
      hidden: rental.status !== "ACTIVE" && rental.status !== "OVERDUE",
    },
    {
      label: "إلغاء الحجز",
      icon: LuBan,
      danger: true,
      onClick: () => setPending({ kind: "cancel", rental }),
      hidden: rental.status !== "PENDING",
    },
  ];

  const items = rentalsQuery.data?.items ?? [];
  const meta = rentalsQuery.data?.meta;
  const filtered = Boolean(category || status || debouncedSearch);

  return (
    <>
      <AdminTopBar
        title="إيجارات المناسبات"
        subtitle="حجوزات الفساتين والبدلات للمناسبات الخاصة"
        action={
          <AdminButton icon={LuPlus} onClick={() => setCreateOpen(true)}>
            إنشاء إيجار
          </AdminButton>
        }
      />

      <FilterBar
        filters={[
          {
            key: "category",
            value: category,
            onChange: filterChange(setCategory),
            options: CATEGORY_OPTIONS,
            placeholder: "نوع المناسبة",
            label: "نوع المناسبة",
          },
          { key: "status", value: status, onChange: filterChange(setStatus), options: STATUS_OPTIONS, placeholder: "كل الحالات", label: "الحالة" },
        ]}
        search={search}
        onSearchChange={filterChange(setSearch)}
        searchPlaceholder="ابحثي باسم القطعة أو الأم"
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={rentalsQuery.isLoading}
        error={rentalsQuery.isError ? rentalsQuery.error : null}
        onRetry={() => rentalsQuery.refetch()}
        rowActions={rowActions}
        emptyTitle={filtered ? "لا توجد حجوزات مطابقة" : "لا توجد حجوزات بعد"}
        emptyDescription={filtered ? "جرّبي تغيير الفلاتر أو البحث." : "أنشئي أول حجز من زر «إنشاء إيجار»."}
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      {createOpen && <CreateRentalModal open onClose={() => setCreateOpen(false)} />}

      <ConfirmDialog
        open={Boolean(activeAction)}
        title={activeAction?.title}
        message={activeAction ? activeAction.message(pending.rental) : ""}
        confirmLabel={activeAction?.confirmLabel}
        cancelLabel="رجوع"
        tone={activeAction?.tone}
        loading={activeAction?.mutation.isPending}
        onConfirm={confirmPending}
        onClose={() => setPending(null)}
      />
    </>
  );
}

export default AdminRentals;
