import { useState } from "react";
import { LuEye } from "react-icons/lu";
import {
  AdminTopBar,
  DataTable,
  FilterBar,
  Modal,
  Pagination,
  StatusPill,
} from "../../components/admin";
import { useAdminPlans, useAdminSubscriptions } from "../../hooks/use-admin";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { statusOptions } from "../../lib/labels";
import { ageFromBirthDate, formatDate, formatNumber, formatPrice } from "../../lib/format";

const PAGE_SIZE = 10;
const STATUS_OPTIONS = statusOptions("subscription");

function Detail({ label, children }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-bold text-stone">{label}</span>
      <span className="text-[15px] text-ink">{children}</span>
    </div>
  );
}

function childLabel(child) {
  return child ? `${child.name} (${ageFromBirthDate(child.birthDate)})` : "—";
}

// Detail view built from the list row (the list already holds user, child, plan, box count).
function SubscriptionDetails({ subscription, onClose }) {
  return (
    <Modal open={Boolean(subscription)} onClose={onClose} title="تفاصيل الاشتراك" size="md">
      {subscription && (
        <div className="grid grid-cols-2 gap-4 rounded-2xl bg-cream p-4">
          <Detail label="الأم">{subscription.user?.name ?? "—"}</Detail>
          <Detail label="الهاتف">
            <span dir="ltr">{subscription.user?.phone ?? "—"}</span>
          </Detail>
          <Detail label="البريد الإلكتروني">
            <span dir="ltr" className="break-all">{subscription.user?.email ?? "—"}</span>
          </Detail>
          <Detail label="الطفل">{childLabel(subscription.child)}</Detail>
          <Detail label="الباقة">{subscription.plan?.name ?? "—"}</Detail>
          <Detail label="السعر الشهري">{formatPrice(subscription.plan?.monthlyPrice)}</Detail>
          <Detail label="قطع في كل بوكس">{formatNumber(subscription.plan?.itemsCount)}</Detail>
          <Detail label="المدة">{subscription.plan?.durationMonths ? `${subscription.plan.durationMonths} شهراً` : "—"}</Detail>
          <Detail label="تاريخ البداية">{formatDate(subscription.startDate)}</Detail>
          <Detail label="تاريخ النهاية">{formatDate(subscription.endDate)}</Detail>
          <Detail label="عدد البوكسات">{formatNumber(subscription._count?.boxes ?? 0)}</Detail>
          <Detail label="الحالة">
            <StatusPill group="subscription" status={subscription.status} />
          </Detail>
          {subscription.pausedAt && <Detail label="متوقف منذ">{formatDate(subscription.pausedAt)}</Detail>}
        </div>
      )}
    </Modal>
  );
}

// Admin subscriptions list: status, plan and search filters, detail view.
function AdminSubscriptions() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [planId, setPlanId] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const [selected, setSelected] = useState(null);

  const subscriptionsQuery = useAdminSubscriptions({
    page,
    limit: PAGE_SIZE,
    status,
    planId,
    search: debouncedSearch,
  });
  const plansQuery = useAdminPlans();
  const planOptions = (plansQuery.data?.items ?? []).map((plan) => ({ value: String(plan.id), label: plan.name }));

  const filterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const columns = [
    { key: "mother", header: "اسم الأم", render: (row) => row.user?.name ?? "—" },
    { key: "child", header: "الطفل", render: (row) => childLabel(row.child) },
    { key: "plan", header: "الباقة", render: (row) => row.plan?.name ?? "—" },
    { key: "startDate", header: "البداية", render: (row) => formatDate(row.startDate) },
    { key: "endDate", header: "النهاية", render: (row) => formatDate(row.endDate) },
    { key: "boxes", header: "البوكسات", render: (row) => formatNumber(row._count?.boxes ?? 0) },
    { key: "status", header: "الحالة", render: (row) => <StatusPill group="subscription" status={row.status} /> },
  ];

  const items = subscriptionsQuery.data?.items ?? [];
  const meta = subscriptionsQuery.data?.meta;
  const filtered = Boolean(status || planId || debouncedSearch);

  return (
    <>
      <AdminTopBar title="الاشتراكات" subtitle="اشتراكات العميلات في باقات البوكسات الشهرية" />

      <FilterBar
        filters={[
          { key: "plan", value: planId, onChange: filterChange(setPlanId), options: planOptions, placeholder: "كل الباقات", label: "الباقة" },
          { key: "status", value: status, onChange: filterChange(setStatus), options: STATUS_OPTIONS, placeholder: "كل الحالات", label: "الحالة" },
        ]}
        search={search}
        onSearchChange={filterChange(setSearch)}
        searchPlaceholder="ابحثي باسم الأم أو الطفل"
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={subscriptionsQuery.isLoading}
        error={subscriptionsQuery.isError ? subscriptionsQuery.error : null}
        onRetry={() => subscriptionsQuery.refetch()}
        onRowClick={setSelected}
        rowActions={(row) => [{ label: "عرض التفاصيل", icon: LuEye, onClick: () => setSelected(row) }]}
        emptyTitle={filtered ? "لا توجد اشتراكات مطابقة" : "لا توجد اشتراكات بعد"}
        emptyDescription={filtered ? "جرّبي تغيير الفلاتر أو البحث." : "تظهر الاشتراكات هنا بعد أن تشترك العميلات في باقة."}
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      <SubscriptionDetails subscription={selected} onClose={() => setSelected(null)} />
    </>
  );
}

export default AdminSubscriptions;
