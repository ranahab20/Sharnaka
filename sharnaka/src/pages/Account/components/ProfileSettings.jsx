import { useState } from "react";
import { LuKeyRound, LuUserPen } from "react-icons/lu";
import Button from "../../../components/Button";
import { useChangePassword, useUpdateProfile } from "../../../hooks/use-profile";
import { getErrorMessage } from "../../../lib/errors";
import { toast } from "../../../Store/toast-store";
import { Card, SectionTitle } from "../shared/ui";

const inputClass = (error) =>
  `h-11 w-full rounded-xl border bg-white px-3 text-sm focus:outline-none ${
    error ? "border-rose-ink bg-[#fff7f5] dark:bg-rose-soft" : "border-sand-line focus:border-olive"
  }`;

function Field({ id, label, error, ...props }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-bold text-ink">
        {label}
      </label>
      <input id={id} aria-invalid={Boolean(error)} className={inputClass(error)} {...props} />
      {error && <p className="mt-1 text-xs font-bold text-rose-ink">{error}</p>}
    </div>
  );
}

function ProfileForm({ profile }) {
  const update = useUpdateProfile();
  const [form, setForm] = useState({
    name: profile?.name ?? "",
    phone: profile?.phone ?? "",
    address: profile?.address ?? "",
  });
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = "الاسم يجب أن يكون حرفين على الأقل.";
    if (!/^\+?\d{8,15}$/.test(form.phone.trim())) next.phone = "رقم الهاتف غير صالح.";
    if (form.address.trim().length > 255) next.address = "العنوان طويل جداً.";
    setErrors(next);
    if (Object.keys(next).length) return;
    update.mutate(
      { name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() },
      {
        onSuccess: () => toast.success("تم حفظ بيانات الحساب"),
        onError: (err) => setErrors({ form: getErrorMessage(err, "تعذر حفظ البيانات.") }),
      },
    );
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h3 className="font-title flex items-center gap-2 text-lg font-bold text-olive">
        <LuUserPen className="h-5 w-5" aria-hidden="true" />
        بيانات الحساب
      </h3>
      {errors.form && (
        <p role="alert" className="text-sm font-bold text-rose-ink">
          {errors.form}
        </p>
      )}
      <Field id="profile-name" label="الاسم الكامل" value={form.name} onChange={set("name")} error={errors.name} />
      <Field id="profile-phone" label="رقم الهاتف" dir="ltr" value={form.phone} onChange={set("phone")} error={errors.phone} />
      <Field id="profile-address" label="عنوان التوصيل" value={form.address} onChange={set("address")} error={errors.address} />
      <p className="text-xs text-stone">البريد الإلكتروني: <span dir="ltr">{profile?.email}</span></p>
      <Button type="submit" disabled={update.isPending} className="h-11 px-6 text-sm font-bold">
        {update.isPending ? "جاري الحفظ..." : "حفظ البيانات"}
      </Button>
    </form>
  );
}

function PasswordForm() {
  const change = useChangePassword();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [errors, setErrors] = useState({});

  const set = (key) => (e) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined, form: undefined }));
  };

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (form.currentPassword.length < 8) next.currentPassword = "أدخلي كلمة المرور الحالية.";
    if (!(form.newPassword.length >= 8 && /[a-z]/.test(form.newPassword) && /[A-Z]/.test(form.newPassword) && /\d/.test(form.newPassword)))
      next.newPassword = "8 خانات على الأقل، وتحتوي على حرف كبير وحرف صغير ورقم.";
    if (form.confirm !== form.newPassword) next.confirm = "كلمتا المرور غير متطابقتين.";
    setErrors(next);
    if (Object.keys(next).length) return;
    change.mutate(
      { currentPassword: form.currentPassword, newPassword: form.newPassword },
      {
        onSuccess: () => {
          toast.success("تم تغيير كلمة المرور");
          setForm({ currentPassword: "", newPassword: "", confirm: "" });
        },
        onError: (err) => setErrors({ form: getErrorMessage(err, "تعذر تغيير كلمة المرور.") }),
      },
    );
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h3 className="font-title flex items-center gap-2 text-lg font-bold text-olive">
        <LuKeyRound className="h-5 w-5" aria-hidden="true" />
        تغيير كلمة المرور
      </h3>
      {errors.form && (
        <p role="alert" className="text-sm font-bold text-rose-ink">
          {errors.form}
        </p>
      )}
      <Field
        id="pw-current"
        type="password"
        dir="ltr"
        autoComplete="current-password"
        label="كلمة المرور الحالية"
        value={form.currentPassword}
        onChange={set("currentPassword")}
        error={errors.currentPassword}
      />
      <Field
        id="pw-new"
        type="password"
        dir="ltr"
        autoComplete="new-password"
        label="كلمة المرور الجديدة"
        value={form.newPassword}
        onChange={set("newPassword")}
        error={errors.newPassword}
      />
      <Field
        id="pw-confirm"
        type="password"
        dir="ltr"
        autoComplete="new-password"
        label="تأكيد كلمة المرور الجديدة"
        value={form.confirm}
        onChange={set("confirm")}
        error={errors.confirm}
      />
      <Button type="submit" disabled={change.isPending} className="h-11 px-6 text-sm font-bold">
        {change.isPending ? "جاري التغيير..." : "تغيير كلمة المرور"}
      </Button>
    </form>
  );
}

function ProfileSettings({ profile }) {
  return (
    <section aria-labelledby="profile-settings" className="mb-10" id="settings">
      <SectionTitle id="profile-settings" title="إعدادات الحساب" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Card>
          <ProfileForm key={profile?.updatedAt ?? "profile"} profile={profile} />
        </Card>
        <Card>
          <PasswordForm />
        </Card>
      </div>
    </section>
  );
}

export default ProfileSettings;
