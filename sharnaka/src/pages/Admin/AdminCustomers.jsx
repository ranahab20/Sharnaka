import { useState } from "react";
import { AdminTopBar, DataTable, FilterBar, Pagination } from "../../components/admin";
import { useAdminUsers } from "../../hooks/use-admin";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { formatDate, formatNumber, formatPrice } from "../../lib/format";

const PAGE_SIZE = 10;

function Count({ value }) {
  return (
    <span className="inline-flex min-w-8 justify-center rounded-full bg-cream px-2.5 py-1 text-sm font-bold text-olive">
      {formatNumber(value ?? 0)}
    </span>
  );
}

// Customers ("العميلات"): parents with contact details, wallet and activity counts.
function AdminCustomers() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());

  const usersQuery = useAdminUsers({ page, limit: PAGE_SIZE, search: debouncedSearch });

  const columns = [
    {
      key: "name",
      header: "الاسم",
      render: (user) => (
        <div className="flex flex-col">
          <span className="font-medium">{user.name}</span>
          <span className="text-xs text-stone" dir="ltr">
            {user.email}
          </span>
        </div>
      ),
    },
    { key: "phone", header: "الهاتف", render: (user) => <span dir="ltr">{user.phone ?? "—"}</span> },
    {
      key: "address",
      header: "العنوان",
      render: (user) => (
        <span className="block max-w-[200px] truncate" title={user.address ?? ""}>
          {user.address || "—"}
        </span>
      ),
    },
    { key: "wallet", header: "المحفظة", className: "whitespace-nowrap", render: (user) => formatPrice(user.walletBalance) },
    { key: "children", header: "الأطفال", render: (user) => <Count value={user._count?.children} /> },
    { key: "subscriptions", header: "الاشتراكات", render: (user) => <Count value={user._count?.subscriptions} /> },
    { key: "purchases", header: "المشتريات", render: (user) => <Count value={user._count?.purchases} /> },
    { key: "rentals", header: "الإيجارات", render: (user) => <Count value={user._count?.rentals} /> },
    { key: "createdAt", header: "تاريخ التسجيل", render: (user) => formatDate(user.createdAt) },
  ];

  const items = usersQuery.data?.items ?? [];
  const meta = usersQuery.data?.meta;

  return (
    <>
      <AdminTopBar
        title="العميلات"
        subtitle={meta && !debouncedSearch ? `${formatNumber(meta.total)} عميلة مسجلة` : "أولياء الأمور المسجلون في المنصة"}
      />

      <FilterBar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="ابحثي بالاسم أو البريد أو الهاتف"
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={usersQuery.isLoading}
        error={usersQuery.isError ? usersQuery.error : null}
        onRetry={() => usersQuery.refetch()}
        emptyTitle={debouncedSearch ? "لا توجد عميلات مطابقات" : "لا توجد عميلات بعد"}
        emptyDescription={debouncedSearch ? "جرّبي كلمة بحث أخرى." : "تظهر العميلات هنا بعد التسجيل."}
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />
    </>
  );
}

export default AdminCustomers;
