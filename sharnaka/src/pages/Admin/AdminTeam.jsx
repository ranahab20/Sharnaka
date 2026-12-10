import { useState } from "react";
import { LuUserPlus } from "react-icons/lu";
import {
  AdminButton,
  AdminField,
  adminInputClass,
  AdminTopBar,
  DataTable,
  Modal,
  Pagination,
  StatusPill,
} from "../../components/admin";
import { useCreateTeamMember, useTeam } from "../../hooks/use-admin";
import { useAuthStore } from "../../Store/auth-store";
import { formatDate } from "../../lib/format";
import { runMutation } from "./shared/admin-actions";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

function validateMember(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = "يرجى إدخال الاسم.";
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) errors.email = "يرجى إدخال بريد إلكتروني صحيح.";
  if (!values.phone.trim()) errors.phone = "يرجى إدخال رقم الهاتف.";
  if (!PASSWORD_RULE.test(values.password)) {
    errors.password = "8 خانات على الأقل: حرف كبير وحرف صغير ورقم.";
  }
  if (values.confirm !== values.password) errors.confirm = "كلمتا المرور غير متطابقتين.";
  return errors;
}

// Adds a new ADMIN account (POST /admin/team).
function AddMemberModal({ onClose }) {
  const [values, setValues] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const createMember = useCreateTeamMember();

  const set = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const found = validateMember(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    runMutation(
      createMember,
      {
        name: values.name.trim(),
        email: values.email.trim().toLowerCase(),
        phone: values.phone.trim(),
        password: values.password,
      },
      { success: "تمت إضافة عضو الفريق.", onSuccess: onClose },
    );
  };

  const field = (name, label, props = {}) => (
    <AdminField label={label} htmlFor={`member-${name}`} required error={errors[name]}>
      <input
        id={`member-${name}`}
        value={values[name]}
        onChange={set(name)}
        className={adminInputClass}
        {...props}
      />
    </AdminField>
  );

  return (
    <Modal
      open
      onClose={onClose}
      title="إضافة عضو للفريق"
      busy={createMember.isPending}
      footer={
        <>
          <AdminButton type="submit" form="member-form" loading={createMember.isPending}>
            إضافة العضو
          </AdminButton>
          <AdminButton variant="secondary" onClick={onClose} disabled={createMember.isPending}>
            إلغاء
          </AdminButton>
        </>
      }
    >
      <form id="member-form" onSubmit={submit} noValidate className="flex flex-col gap-5">
        {field("name", "الاسم", { maxLength: 100, autoComplete: "off" })}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {field("email", "البريد الإلكتروني", { type: "email", dir: "ltr", autoComplete: "off" })}
          {field("phone", "رقم الهاتف", { type: "tel", dir: "ltr", maxLength: 20, autoComplete: "off" })}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {field("password", "كلمة المرور", { type: "password", dir: "ltr", autoComplete: "new-password" })}
          {field("confirm", "تأكيد كلمة المرور", { type: "password", dir: "ltr", autoComplete: "new-password" })}
        </div>
        <p className="text-xs text-stone">يحصل العضو على صلاحيات الإدارة كاملة.</p>
      </form>
    </Modal>
  );
}

// Admin team: every ADMIN account, and a form to add one.
function AdminTeam() {
  const [adding, setAdding] = useState(false);
  const [page, setPage] = useState(1);
  const teamQuery = useTeam({ page, limit: 10 });
  const meta = teamQuery.data?.meta;
  const currentUserId = useAuthStore((state) => state.user?.id);

  const columns = [
    {
      key: "name",
      header: "الاسم",
      render: (member) => (
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-olive text-sm font-bold text-cream-ink">
            {(member.name ?? "؟").trim().charAt(0)}
          </span>
          <span className="font-medium">{member.name}</span>
          {member.id === currentUserId && <StatusPill tone="info">أنتِ</StatusPill>}
        </div>
      ),
    },
    { key: "email", header: "البريد الإلكتروني", render: (member) => <span dir="ltr">{member.email}</span> },
    { key: "phone", header: "الهاتف", render: (member) => <span dir="ltr">{member.phone ?? "—"}</span> },
    { key: "createdAt", header: "تاريخ الإضافة", render: (member) => formatDate(member.createdAt) },
  ];

  return (
    <>
      <AdminTopBar
        title="الفريق"
        subtitle="حسابات فريق الإدارة"
        action={
          <AdminButton icon={LuUserPlus} onClick={() => setAdding(true)}>
            إضافة عضو
          </AdminButton>
        }
      />

      <DataTable
        columns={columns}
        rows={teamQuery.data?.items ?? []}
        loading={teamQuery.isLoading}
        error={teamQuery.isError ? teamQuery.error : null}
        onRetry={() => teamQuery.refetch()}
        emptyTitle="لا يوجد أعضاء بعد"
        emptyDescription="أضيفي أول عضو من زر «إضافة عضو»."
      />

      <Pagination page={meta?.page ?? page} totalPages={meta?.totalPages ?? 1} onPageChange={setPage} />

      {adding && <AddMemberModal onClose={() => setAdding(false)} />}
    </>
  );
}

export default AdminTeam;
