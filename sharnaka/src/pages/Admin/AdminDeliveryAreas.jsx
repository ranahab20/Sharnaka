import { useState } from "react";
import { LuPencil, LuPlus, LuPower } from "react-icons/lu";
import {
  AdminButton,
  AdminField,
  adminInputClass,
  AdminTopBar,
  ConfirmDialog,
  DataTable,
  FilterBar,
  Modal,
  StatusPill,
} from "../../components/admin";
import { useAdminDeliveryAreas, useCreateDeliveryArea, useUpdateDeliveryArea } from "../../hooks/use-admin";
import { formatPrice, toNumber } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";

const STATE_OPTIONS = [
  { value: "active", label: "فعّالة" },
  { value: "inactive", label: "متوقفة" },
];

// Create or edit a delivery area. area: null to create.
function AreaFormModal({ area, governorates, onClose }) {
  const isEdit = Boolean(area);
  const [values, setValues] = useState({
    governorate: area?.governorate ?? "",
    area: area?.area ?? "",
    shippingFee: area ? String(toNumber(area.shippingFee) ?? 0) : "",
  });
  const [errors, setErrors] = useState({});
  const createArea = useCreateDeliveryArea();
  const updateArea = useUpdateDeliveryArea();
  const mutation = isEdit ? updateArea : createArea;

  const set = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const found = {};
    if (!values.governorate.trim()) found.governorate = "يرجى إدخال المحافظة.";
    if (!values.area.trim()) found.area = "يرجى إدخال المنطقة.";
    const fee = Number(values.shippingFee);
    if (values.shippingFee === "" || !Number.isFinite(fee) || fee < 0) found.shippingFee = "أدخلي رسوماً صحيحة (0 أو أكثر).";
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const data = { governorate: values.governorate.trim(), area: values.area.trim(), shippingFee: fee };
    runMutation(mutation, isEdit ? { id: area.id, data } : data, {
      success: isEdit ? "تم حفظ المنطقة." : "تمت إضافة المنطقة.",
      onSuccess: onClose,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "تعديل منطقة التوصيل" : "إضافة منطقة توصيل"}
      busy={mutation.isPending}
      footer={
        <>
          <AdminButton type="submit" form="area-form" loading={mutation.isPending}>
            {isEdit ? "حفظ التعديلات" : "إضافة المنطقة"}
          </AdminButton>
          <AdminButton variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            إلغاء
          </AdminButton>
        </>
      }
    >
      <form id="area-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <AdminField label="المحافظة" htmlFor="area-governorate" required error={errors.governorate}>
            <input
              id="area-governorate"
              list="area-governorates"
              value={values.governorate}
              maxLength={100}
              onChange={set("governorate")}
              placeholder="مثال: دمشق"
              className={adminInputClass}
            />
            <datalist id="area-governorates">
              {governorates.map((name) => (
                <option key={name} value={name} />
              ))}
            </datalist>
          </AdminField>
          <AdminField label="المنطقة" htmlFor="area-name" required error={errors.area}>
            <input
              id="area-name"
              value={values.area}
              maxLength={100}
              onChange={set("area")}
              placeholder="مثال: المزة"
              className={adminInputClass}
            />
          </AdminField>
        </div>
        <AdminField label="رسوم الشحن (ل.س)" htmlFor="area-fee" required error={errors.shippingFee}>
          <input
            id="area-fee"
            type="number"
            min="0"
            inputMode="numeric"
            value={values.shippingFee}
            onChange={set("shippingFee")}
            className={adminInputClass}
          />
        </AdminField>
      </form>
    </Modal>
  );
}

// Delivery areas: shipping fee per governorate and area, with an active toggle.
// The admin endpoint returns every area at once, so filters run in the browser.
function AdminDeliveryAreas() {
  const [governorate, setGovernorate] = useState("");
  const [state, setState] = useState("");
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(null); // { area }
  const [formKey, setFormKey] = useState(0);
  const [toToggle, setToToggle] = useState(null);

  const areasQuery = useAdminDeliveryAreas();
  const updateArea = useUpdateDeliveryArea();

  const all = areasQuery.data?.items ?? [];
  const governorates = [...new Set(all.map((area) => area.governorate))].sort((a, b) => a.localeCompare(b, "ar"));
  const term = search.trim();
  const rows = all
    .filter((area) => !governorate || area.governorate === governorate)
    .filter((area) => !state || (state === "active" ? area.isActive : !area.isActive))
    .filter((area) => !term || area.area.includes(term) || area.governorate.includes(term))
    .sort((a, b) => a.governorate.localeCompare(b.governorate, "ar") || a.area.localeCompare(b.area, "ar"));

  const openForm = (area) => {
    setFormKey((key) => key + 1);
    setForm({ area });
  };

  const confirmToggle = () => {
    if (!toToggle) return;
    runMutation(
      updateArea,
      { id: toToggle.id, data: { isActive: !toToggle.isActive } },
      {
        success: toToggle.isActive ? "تم إيقاف التوصيل لهذه المنطقة." : "تم تفعيل التوصيل لهذه المنطقة.",
        onSuccess: () => setToToggle(null),
      },
    );
  };

  const columns = [
    { key: "governorate", header: "المحافظة" },
    { key: "area", header: "المنطقة", render: (area) => <span className="font-medium">{area.area}</span> },
    { key: "shippingFee", header: "رسوم الشحن", className: "whitespace-nowrap", render: (area) => formatPrice(area.shippingFee) },
    {
      key: "isActive",
      header: "الحالة",
      render: (area) =>
        area.isActive ? <StatusPill tone="success">فعّالة</StatusPill> : <StatusPill tone="neutral">متوقفة</StatusPill>,
    },
  ];

  const rowActions = (area) => [
    { label: "تعديل", icon: LuPencil, onClick: () => openForm(area) },
    {
      label: area.isActive ? "إيقاف التوصيل" : "تفعيل التوصيل",
      icon: LuPower,
      danger: area.isActive,
      onClick: () => setToToggle(area),
    },
  ];

  const filtered = Boolean(governorate || state || term);

  return (
    <>
      <AdminTopBar
        title="مناطق التوصيل"
        subtitle="المناطق المتاحة للتوصيل ورسوم الشحن لكل منها"
        action={
          <AdminButton icon={LuPlus} onClick={() => openForm(null)}>
            إضافة منطقة
          </AdminButton>
        }
      />

      <FilterBar
        filters={[
          {
            key: "governorate",
            value: governorate,
            onChange: setGovernorate,
            options: governorates.map((name) => ({ value: name, label: name })),
            placeholder: "كل المحافظات",
            label: "المحافظة",
          },
          { key: "state", value: state, onChange: setState, options: STATE_OPTIONS, placeholder: "كل الحالات", label: "الحالة" },
        ]}
        search={search}
        onSearchChange={setSearch}
        searchPlaceholder="ابحثي باسم المنطقة"
      />

      <DataTable
        columns={columns}
        rows={rows}
        loading={areasQuery.isLoading}
        error={areasQuery.isError ? areasQuery.error : null}
        onRetry={() => areasQuery.refetch()}
        rowActions={rowActions}
        onRowClick={openForm}
        emptyTitle={filtered ? "لا توجد مناطق مطابقة" : "لا توجد مناطق توصيل بعد"}
        emptyDescription={filtered ? "جرّبي تغيير الفلاتر أو البحث." : "أضيفي أول منطقة من زر «إضافة منطقة»."}
      />

      {form && (
        <AreaFormModal key={formKey} area={form.area} governorates={governorates} onClose={() => setForm(null)} />
      )}

      <ConfirmDialog
        open={Boolean(toToggle)}
        title={toToggle?.isActive ? "إيقاف التوصيل" : "تفعيل التوصيل"}
        tone={toToggle?.isActive ? "danger" : "primary"}
        confirmLabel={toToggle?.isActive ? "إيقاف" : "تفعيل"}
        cancelLabel="رجوع"
        message={
          toToggle?.isActive
            ? `لن تتمكن العميلات من اختيار «${toToggle?.governorate} - ${toToggle?.area}» عند إتمام الطلب.`
            : `ستظهر «${toToggle?.governorate ?? ""} - ${toToggle?.area ?? ""}» للعميلات عند إتمام الطلب.`
        }
        loading={updateArea.isPending}
        onConfirm={confirmToggle}
        onClose={() => setToToggle(null)}
      />
    </>
  );
}

export default AdminDeliveryAreas;
