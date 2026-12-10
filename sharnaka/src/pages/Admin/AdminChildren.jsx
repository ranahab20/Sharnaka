import { useState } from "react";
import { AdminTopBar, DataTable, FilterBar, Pagination, StatusPill } from "../../components/admin";
import { useAdminChildren } from "../../hooks/use-admin";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import { COLOR_LABELS, getLabel } from "../../lib/labels";
import { ageFromBirthDate, formatDate, formatNumber } from "../../lib/format";

const PAGE_SIZE = 10;

const GENDER_LABELS = { girl: "بنت", boy: "ولد" };

// stylePrefs is free JSON from the parent app: { gender, colors[], styles[] }.
function prefsSummary(prefs) {
  if (!prefs || typeof prefs !== "object") return "—";
  const colors = Array.isArray(prefs.colors) ? prefs.colors.map((color) => getLabel(COLOR_LABELS, color)) : [];
  return colors.length ? colors.join("، ") : "—";
}

// Child profiles ("ملفات الأطفال"): age, height, preferences, parent and subscriptions.
function AdminChildren() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());

  const childrenQuery = useAdminChildren({ page, limit: PAGE_SIZE, search: debouncedSearch });

  const columns = [
    {
      key: "name",
      header: "الطفل",
      render: (child) => {
        const gender = child.stylePrefs?.gender;
        return (
          <div className="flex items-center gap-2">
            <span className="font-medium">{child.name}</span>
            {GENDER_LABELS[gender] && <StatusPill tone="neutral">{GENDER_LABELS[gender]}</StatusPill>}
          </div>
        );
      },
    },
    { key: "age", header: "العمر", render: (child) => ageFromBirthDate(child.birthDate) },
    { key: "birthDate", header: "تاريخ الميلاد", render: (child) => formatDate(child.birthDate) },
    { key: "height", header: "الطول", render: (child) => (child.height ? `${formatNumber(child.height)} سم` : "—") },
    { key: "prefs", header: "الألوان المفضلة", render: (child) => prefsSummary(child.stylePrefs) },
    {
      key: "parent",
      header: "الأم",
      render: (child) => (
        <div className="flex flex-col">
          <span>{child.user?.name ?? "—"}</span>
          {child.user?.phone && (
            <span className="text-xs text-stone" dir="ltr">
              {child.user.phone}
            </span>
          )}
        </div>
      ),
    },
    { key: "subscriptions", header: "الاشتراكات", render: (child) => formatNumber(child._count?.subscriptions ?? 0) },
  ];

  const items = childrenQuery.data?.items ?? [];
  const meta = childrenQuery.data?.meta;

  return (
    <>
      <AdminTopBar
        title="ملفات الأطفال"
        subtitle={meta && !debouncedSearch ? `${formatNumber(meta.total)} ملف طفل` : "ملفات الأطفال وقياساتهم وتفضيلاتهم"}
      />

      <FilterBar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="ابحثي باسم الطفل أو الأم"
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={childrenQuery.isLoading}
        error={childrenQuery.isError ? childrenQuery.error : null}
        onRetry={() => childrenQuery.refetch()}
        emptyTitle={debouncedSearch ? "لا توجد ملفات مطابقة" : "لا توجد ملفات أطفال بعد"}
        emptyDescription={debouncedSearch ? "جرّبي كلمة بحث أخرى." : "تظهر الملفات هنا بعد أن تضيف الأمهات أطفالهن."}
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />
    </>
  );
}

export default AdminChildren;
