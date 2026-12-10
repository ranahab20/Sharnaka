import { useState } from "react";
import { LuPencil, LuPlus, LuPower } from "react-icons/lu";
import {
  AdminButton,
  AdminField,
  adminInputClass,
  AdminTopBar,
  ConfirmDialog,
  DataTable,
  Modal,
  StatusPill,
} from "../../components/admin";
import { useAdminPlans, useCreatePlan, useUpdatePlan } from "../../hooks/use-admin";
import { PLAN_DURATIONS } from "../../lib/labels";
import { formatNumber, formatPrice, toNumber } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";

function validatePlan(values) {
  const errors = {};
  const name = values.name.trim();
  if (name.length < 2) errors.name = "اسم الباقة حرفان على الأقل.";
  const price = Number(values.monthlyPrice);
  if (!values.monthlyPrice || !Number.isFinite(price) || price < 1 || price > 10_000_000) {
    errors.monthlyPrice = "أدخلي سعراً بين 1 و10,000,000.";
  }
  const items = Number(values.itemsCount);
  if (!Number.isInteger(items) || items < 1 || items > 30) errors.itemsCount = "عدد القطع من 1 إلى 30.";
  return errors;
}

// Create or edit a plan. plan: null to create.
function PlanFormModal({ plan, onClose }) {
  const isEdit = Boolean(plan);
  const [values, setValues] = useState({
    name: plan?.name ?? "",
    monthlyPrice: plan ? String(toNumber(plan.monthlyPrice) ?? "") : "",
    itemsCount: plan ? String(plan.itemsCount) : "",
    durationMonths: String(plan?.durationMonths ?? 6),
    isActive: plan?.isActive ?? true,
  });
  const [errors, setErrors] = useState({});
  const createPlan = useCreatePlan();
  const updatePlan = useUpdatePlan();
  const mutation = isEdit ? updatePlan : createPlan;

  const set = (field) => (value) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const found = validatePlan(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    // durationMonths and isActive have no @Type on the backend: send a real number and boolean.
    const data = {
      name: values.name.trim(),
      monthlyPrice: Number(values.monthlyPrice),
      itemsCount: Number(values.itemsCount),
      durationMonths: Number(values.durationMonths),
      isActive: Boolean(values.isActive),
    };
    runMutation(mutation, isEdit ? { id: plan.id, data } : data, {
      success: isEdit ? "تم حفظ الباقة." : "تمت إضافة الباقة.",
      onSuccess: onClose,
    });
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={isEdit ? "تعديل الباقة" : "إضافة باقة جديدة"}
      busy={mutation.isPending}
      footer={
        <>
          <AdminButton type="submit" form="plan-form" loading={mutation.isPending}>
            {isEdit ? "حفظ التعديلات" : "إضافة الباقة"}
          </AdminButton>
          <AdminButton variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            إلغاء
          </AdminButton>
        </>
      }
    >
      <form id="plan-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        <AdminField label="اسم الباقة" htmlFor="plan-name" required error={errors.name}>
          <input
            id="plan-name"
            value={values.name}
            maxLength={100}
            onChange={(event) => set("name")(event.target.value)}
            placeholder="مثال: الباقة الفضية"
            className={adminInputClass}
          />
        </AdminField>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <AdminField label="السعر الشهري (ل.س)" htmlFor="plan-price" required error={errors.monthlyPrice}>
            <input
              id="plan-price"
              type="number"
              min="1"
              inputMode="numeric"
              value={values.monthlyPrice}
              onChange={(event) => set("monthlyPrice")(event.target.value)}
              className={adminInputClass}
            />
          </AdminField>
          <AdminField label="قطع في كل بوكس" htmlFor="plan-items" required error={errors.itemsCount}>
            <input
              id="plan-items"
              type="number"
              min="1"
              max="30"
              inputMode="numeric"
              value={values.itemsCount}
              onChange={(event) => set("itemsCount")(event.target.value)}
              className={adminInputClass}
            />
          </AdminField>
          <AdminField label="المدة" htmlFor="plan-duration" required>
            <select
              id="plan-duration"
              value={values.durationMonths}
              onChange={(event) => set("durationMonths")(event.target.value)}
              className={`${adminInputClass} cursor-pointer`}
            >
              {PLAN_DURATIONS.map((months) => (
                <option key={months} value={months}>
                  {months} شهراً
                </option>
              ))}
            </select>
          </AdminField>
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl bg-cream px-4 py-3 text-[15px] font-medium text-olive">
          <input
            type="checkbox"
            checked={values.isActive}
            onChange={(event) => set("isActive")(event.target.checked)}
            className="h-4 w-4 accent-[#3d4533]"
          />
          الباقة فعّالة وتظهر للعميلات
        </label>
      </form>
    </Modal>
  );
}

// Subscription plans: list, create, edit and activate or deactivate.
function AdminPlans() {
  const [form, setForm] = useState(null); // { plan }
  const [formKey, setFormKey] = useState(0);
  const [toToggle, setToToggle] = useState(null);
  const plansQuery = useAdminPlans();
  const updatePlan = useUpdatePlan();

  const openForm = (plan) => {
    setFormKey((key) => key + 1);
    setForm({ plan });
  };

  const confirmToggle = () => {
    if (!toToggle) return;
    runMutation(
      updatePlan,
      { id: toToggle.id, data: { isActive: !toToggle.isActive } },
      {
        success: toToggle.isActive ? "تم إيقاف الباقة." : "تم تفعيل الباقة.",
        onSuccess: () => setToToggle(null),
      },
    );
  };

  const columns = [
    { key: "name", header: "الباقة", render: (plan) => <span className="font-medium">{plan.name}</span> },
    { key: "monthlyPrice", header: "السعر الشهري", className: "whitespace-nowrap", render: (plan) => formatPrice(plan.monthlyPrice) },
    { key: "itemsCount", header: "قطع في كل بوكس", render: (plan) => formatNumber(plan.itemsCount) },
    { key: "durationMonths", header: "المدة", render: (plan) => `${plan.durationMonths} شهراً` },
    {
      key: "isActive",
      header: "الحالة",
      render: (plan) =>
        plan.isActive ? <StatusPill tone="success">فعّالة</StatusPill> : <StatusPill tone="neutral">متوقفة</StatusPill>,
    },
  ];

  const rowActions = (plan) => [
    { label: "تعديل", icon: LuPencil, onClick: () => openForm(plan) },
    {
      label: plan.isActive ? "إيقاف الباقة" : "تفعيل الباقة",
      icon: LuPower,
      danger: plan.isActive,
      onClick: () => setToToggle(plan),
    },
  ];

  return (
    <>
      <AdminTopBar
        title="الباقات"
        subtitle="باقات الاشتراك الشهري وأسعارها"
        action={
          <AdminButton icon={LuPlus} onClick={() => openForm(null)}>
            إضافة باقة
          </AdminButton>
        }
      />

      <DataTable
        columns={columns}
        rows={plansQuery.data?.items ?? []}
        loading={plansQuery.isLoading}
        error={plansQuery.isError ? plansQuery.error : null}
        onRetry={() => plansQuery.refetch()}
        rowActions={rowActions}
        onRowClick={openForm}
        emptyTitle="لا توجد باقات بعد"
        emptyDescription="أضيفي أول باقة من زر «إضافة باقة»."
      />

      {form && <PlanFormModal key={formKey} plan={form.plan} onClose={() => setForm(null)} />}

      <ConfirmDialog
        open={Boolean(toToggle)}
        title={toToggle?.isActive ? "إيقاف الباقة" : "تفعيل الباقة"}
        tone={toToggle?.isActive ? "danger" : "primary"}
        confirmLabel={toToggle?.isActive ? "إيقاف" : "تفعيل"}
        cancelLabel="رجوع"
        message={
          toToggle?.isActive
            ? `لن تظهر «${toToggle?.name}» للعميلات الجدد. الاشتراكات الحالية تبقى كما هي.`
            : `ستظهر «${toToggle?.name ?? ""}» للعميلات من جديد.`
        }
        loading={updatePlan.isPending}
        onConfirm={confirmToggle}
        onClose={() => setToToggle(null)}
      />
    </>
  );
}

export default AdminPlans;
