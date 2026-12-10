import { useState } from "react";
import { LuBan, LuPackageCheck, LuTruck } from "react-icons/lu";
import {
  AdminTopBar,
  ConfirmDialog,
  DataTable,
  FilterBar,
  Pagination,
  StatusPill,
} from "../../components/admin";
import { useAdminPurchases, useUpdatePurchaseStatus } from "../../hooks/use-admin";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { getLabel, SIZE_LABELS, statusOptions } from "../../lib/labels";
import { formatDate, formatPrice } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";
import { orderNumber } from "./shared/admin-format";
import ItemCell from "./shared/ItemCell";

const PAGE_SIZE = 10;
const STATUS_OPTIONS = statusOptions("order");

// Status changes the admin may make, by current status (backend PURCHASE_TRANSITIONS).
const NEXT = {
  PAID: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["DELIVERED", "CANCELLED"],
};

const CHANGE = {
  SHIPPED: {
    label: "تسجيل الشحن",
    icon: LuTruck,
    title: "شحن الطلب",
    confirmLabel: "تأكيد الشحن",
    success: "تم تسجيل شحن الطلب.",
    message: (purchase) => `سيتم تسجيل الطلب ${orderNumber(purchase.id)} كـ«تم الشحن».`,
  },
  DELIVERED: {
    label: "تسجيل التسليم",
    icon: LuPackageCheck,
    title: "تسليم الطلب",
    confirmLabel: "تأكيد التسليم",
    success: "تم تسجيل تسليم الطلب.",
    message: (purchase) => `سيتم تسجيل الطلب ${orderNumber(purchase.id)} كـ«تم التسليم».`,
  },
  CANCELLED: {
    label: "إلغاء الطلب",
    icon: LuBan,
    danger: true,
    tone: "danger",
    title: "إلغاء الطلب",
    confirmLabel: "إلغاء الطلب",
    success: "تم إلغاء الطلب وإرجاع المبلغ إلى المحفظة.",
    message: (purchase) => (
      <div className="flex flex-col gap-3 text-[15px] leading-relaxed text-stone">
        <p>
          سيتم إلغاء الطلب {orderNumber(purchase.id)} وإعادة القطعة «{purchase.clothingItem?.name ?? "—"}» إلى
          المتاح.
        </p>
        <p className="rounded-xl bg-sage-pale px-4 py-3 font-bold text-olive">
          سيتم إرجاع {formatPrice(purchase.price)} إلى محفظة {purchase.user?.name ?? "العميلة"}.
        </p>
        <p className="text-sm">رسوم الشحن لا تُسترد.</p>
      </div>
    ),
  },
};

function address(purchase) {
  const checkout = purchase.checkout;
  if (!checkout) return "—";
  return [checkout.governorate, checkout.area].filter(Boolean).join(" - ") || "—";
}

// Customer purchases ("الطلبات"): status filter, search, and status changes.
function AdminPurchases() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const [pending, setPending] = useState(null); // { purchase, status }

  const purchasesQuery = useAdminPurchases({ page, limit: PAGE_SIZE, status, search: debouncedSearch });
  const updateStatus = useUpdatePurchaseStatus();

  const filterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const change = pending ? CHANGE[pending.status] : null;

  const confirmChange = () => {
    if (!pending) return;
    runMutation(
      updateStatus,
      { id: pending.purchase.id, status: pending.status },
      { success: CHANGE[pending.status].success, onSuccess: () => setPending(null) },
    );
  };

  const columns = [
    { key: "id", header: "رقم الطلب", render: (purchase) => orderNumber(purchase.id) },
    {
      key: "item",
      header: "القطعة",
      render: (purchase) => (
        <ItemCell
          item={purchase.clothingItem}
          subtitle={getLabel(SIZE_LABELS, purchase.clothingItem?.size)}
          className="max-w-[220px]"
        />
      ),
    },
    {
      key: "customer",
      header: "العميلة",
      render: (purchase) => (
        <div className="flex flex-col">
          <span>{purchase.user?.name ?? "—"}</span>
          {purchase.user?.phone && (
            <span className="text-xs text-stone" dir="ltr">
              {purchase.user.phone}
            </span>
          )}
        </div>
      ),
    },
    { key: "address", header: "التوصيل", render: address },
    { key: "price", header: "السعر", className: "whitespace-nowrap", render: (purchase) => formatPrice(purchase.price) },
    { key: "createdAt", header: "التاريخ", render: (purchase) => formatDate(purchase.createdAt) },
    { key: "status", header: "الحالة", render: (purchase) => <StatusPill group="order" status={purchase.status} /> },
  ];

  const rowActions = (purchase) =>
    (NEXT[purchase.status] ?? []).map((next) => ({
      label: CHANGE[next].label,
      icon: CHANGE[next].icon,
      danger: CHANGE[next].danger,
      onClick: () => setPending({ purchase, status: next }),
    }));

  const items = purchasesQuery.data?.items ?? [];
  const meta = purchasesQuery.data?.meta;
  const filtered = Boolean(status || debouncedSearch);

  return (
    <>
      <AdminTopBar title="الطلبات" subtitle="مشتريات العميلات من المتجر وحالة شحنها" />

      <FilterBar
        filters={[
          { key: "status", value: status, onChange: filterChange(setStatus), options: STATUS_OPTIONS, placeholder: "كل الحالات", label: "الحالة" },
        ]}
        search={search}
        onSearchChange={filterChange(setSearch)}
        searchPlaceholder="ابحثي باسم القطعة أو العميلة"
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={purchasesQuery.isLoading}
        error={purchasesQuery.isError ? purchasesQuery.error : null}
        onRetry={() => purchasesQuery.refetch()}
        rowActions={rowActions}
        emptyTitle={filtered ? "لا توجد طلبات مطابقة" : "لا توجد طلبات بعد"}
        emptyDescription={filtered ? "جرّبي تغيير الفلاتر أو البحث." : "ستظهر هنا مشتريات العميلات بعد الدفع."}
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      <ConfirmDialog
        open={Boolean(change)}
        title={change?.title}
        message={change ? change.message(pending.purchase) : ""}
        confirmLabel={change?.confirmLabel}
        cancelLabel="رجوع"
        tone={change?.tone}
        loading={updateStatus.isPending}
        onConfirm={confirmChange}
        onClose={() => setPending(null)}
      />
    </>
  );
}

export default AdminPurchases;
