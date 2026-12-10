import { useState } from "react";
import { LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import {
  AdminButton,
  AdminTopBar,
  ConfirmDialog,
  DataTable,
  FilterBar,
  Pagination,
  StatusPill,
} from "../../components/admin";
import { useAdminClothingItems, useDeleteClothingItem } from "../../hooks/use-admin";
import { useDebouncedValue } from "../../hooks/use-debounced-value";
import {
  CATEGORY_LABELS,
  CATEGORY_OPTIONS,
  CONDITION_LABELS,
  CONDITION_OPTIONS,
  getLabel,
  SIZE_LABELS,
  SIZE_OPTIONS,
  statusOptions,
} from "../../lib/labels";
import { formatPrice, toNumber } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";
import ItemCell from "./shared/ItemCell";
import ClothingFormModal from "./clothing/ClothingFormModal";

const PAGE_SIZE = 10;
const STATUS_OPTIONS = statusOptions("clothing");

const price = (value) => (toNumber(value) ? formatPrice(value) : "—");

// Admin clothing catalogue: filters, thumbnails, create/edit with images, delete.
function AdminClothing() {
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState("");
  const [size, setSize] = useState("");
  const [condition, setCondition] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim());
  const [form, setForm] = useState(null); // { item } (item null = create)
  const [formKey, setFormKey] = useState(0);
  const [toDelete, setToDelete] = useState(null);

  const itemsQuery = useAdminClothingItems({
    page,
    limit: PAGE_SIZE,
    category,
    size,
    condition,
    status,
    search: debouncedSearch,
  });
  const deleteItem = useDeleteClothingItem();

  const filterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const openForm = (item) => {
    setFormKey((key) => key + 1);
    setForm({ item });
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    runMutation(deleteItem, toDelete.id, {
      success: "تم حذف القطعة.",
      onSuccess: () => setToDelete(null),
    });
  };

  const columns = [
    {
      key: "item",
      header: "القطعة",
      render: (item) => <ItemCell item={item} subtitle={item.brand || undefined} className="max-w-[240px]" />,
    },
    { key: "category", header: "الفئة", render: (item) => getLabel(CATEGORY_LABELS, item.category) },
    { key: "size", header: "المقاس", className: "whitespace-nowrap", render: (item) => getLabel(SIZE_LABELS, item.size) },
    { key: "condition", header: "حالة القطعة", render: (item) => getLabel(CONDITION_LABELS, item.condition) },
    { key: "salePrice", header: "سعر البيع", className: "whitespace-nowrap", render: (item) => price(item.salePrice) },
    { key: "rentPrice", header: "الإيجار / يوم", className: "whitespace-nowrap", render: (item) => price(item.rentPrice) },
    { key: "status", header: "التوفر", render: (item) => <StatusPill group="clothing" status={item.status} /> },
  ];

  const rowActions = (item) => [
    { label: "تعديل", icon: LuPencil, onClick: () => openForm(item) },
    { label: "حذف", icon: LuTrash2, danger: true, onClick: () => setToDelete(item) },
  ];

  const items = itemsQuery.data?.items ?? [];
  const meta = itemsQuery.data?.meta;
  const filtered = Boolean(category || size || condition || status || debouncedSearch);

  return (
    <>
      <AdminTopBar
        title="القطع"
        subtitle={meta && !filtered ? `${meta.total} قطعة في المخزون` : "إدارة قطع الملابس وصورها وأسعارها"}
        action={
          <AdminButton icon={LuPlus} onClick={() => openForm(null)}>
            إضافة قطعة
          </AdminButton>
        }
      />

      <FilterBar
        filters={[
          { key: "category", value: category, onChange: filterChange(setCategory), options: CATEGORY_OPTIONS, placeholder: "كل الفئات", label: "الفئة" },
          { key: "size", value: size, onChange: filterChange(setSize), options: SIZE_OPTIONS, placeholder: "كل المقاسات", label: "المقاس" },
          { key: "condition", value: condition, onChange: filterChange(setCondition), options: CONDITION_OPTIONS, placeholder: "كل حالات القطع", label: "حالة القطعة" },
          { key: "status", value: status, onChange: filterChange(setStatus), options: STATUS_OPTIONS, placeholder: "كل الحالات", label: "التوفر" },
        ]}
        search={search}
        onSearchChange={filterChange(setSearch)}
        searchPlaceholder="ابحثي باسم القطعة أو الماركة"
      />

      <DataTable
        columns={columns}
        rows={items}
        loading={itemsQuery.isLoading}
        error={itemsQuery.isError ? itemsQuery.error : null}
        onRetry={() => itemsQuery.refetch()}
        rowActions={rowActions}
        onRowClick={openForm}
        emptyTitle={filtered ? "لا توجد قطع مطابقة" : "لا توجد قطع بعد"}
        emptyDescription={filtered ? "جرّبي تغيير الفلاتر أو البحث." : "أضيفي أول قطعة من زر «إضافة قطعة»."}
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      {form && <ClothingFormModal key={formKey} item={form.item} onClose={() => setForm(null)} />}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="حذف القطعة"
        tone="danger"
        confirmLabel="حذف نهائياً"
        cancelLabel="رجوع"
        message={
          toDelete
            ? `سيتم حذف «${toDelete.name}» وصورها نهائياً. لا يمكن حذف قطعة مرتبطة بطلبات أو إيجارات أو بوكسات.`
            : ""
        }
        loading={deleteItem.isPending}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </>
  );
}

export default AdminClothing;
