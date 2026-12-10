import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import motherChildImg from "../../assets/mother.png";
import leave from "../../assets/Container.png";
import { useRegister } from "../../hooks/use-auth";
import { getErrorMessage } from "../../lib/errors";
import { FieldError, FormAlert, SoonBadge } from "./auth-ui";
import {
  fieldClass,
  isStrongPassword,
  isValidEmail,
  isValidPhone,
  targetAfterAuth,
} from "./auth-helpers";

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  address: "",
  password: "",
  confirmPassword: "",
};

function validate(form, agreed) {
  const errors = {};
  if (!form.name.trim()) errors.name = "يرجى إدخال الاسم الكامل.";
  else if (form.name.trim().length > 100) errors.name = "الاسم طويل جداً.";

  if (!form.phone.trim()) errors.phone = "يرجى إدخال رقم الهاتف.";
  else if (!isValidPhone(form.phone.trim())) errors.phone = "رقم الهاتف غير صالح. أدخلي من 8 إلى 15 رقماً.";

  if (!form.email.trim()) errors.email = "يرجى إدخال البريد الإلكتروني.";
  else if (!isValidEmail(form.email.trim())) errors.email = "صيغة البريد الإلكتروني غير صحيحة.";

  if (form.address.trim().length > 255) errors.address = "العنوان طويل جداً.";

  if (!form.password) errors.password = "يرجى إدخال كلمة المرور.";
  else if (!isStrongPassword(form.password))
    errors.password = "8 خانات على الأقل، وتحتوي على حرف كبير وحرف صغير ورقم.";

  if (!form.confirmPassword) errors.confirmPassword = "يرجى تأكيد كلمة المرور.";
  else if (form.password !== form.confirmPassword) errors.confirmPassword = "كلمتا المرور غير متطابقتين.";

  if (!agreed) errors.terms = "يرجى الموافقة على الشروط والأحكام وسياسة الخصوصية.";
  return errors;
}

// Strength meter: one bar per rule met (length, lower, upper, digit).
function passwordScore(password) {
  if (!password) return 0;
  return [password.length >= 8, /[a-z]/.test(password), /[A-Z]/.test(password), /\d/.test(password)].filter(
    Boolean,
  ).length;
}

const SCORE_LABELS = ["", "ضعيفة", "ضعيفة", "متوسطة", "قوية"];

function RegisterPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const { mutate: registerMutate, isPending } = useRegister();
  const navigate = useNavigate();
  const location = useLocation();
  const score = passwordScore(form.password);

  const setField = (key) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setServerError("");
    const nextErrors = validate(form, agreed);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      confirmPassword: form.confirmPassword,
    };
    if (form.address.trim()) payload.address = form.address.trim();

    registerMutate(payload, {
      // useRegister stores the user and both tokens in the auth store.
      onSuccess: (result) => {
        navigate(targetAfterAuth(result?.user, location.state), { replace: true });
      },
      onError: (err) => {
        setServerError(getErrorMessage(err, "تعذر إنشاء الحساب، يرجى المحاولة مرة أخرى."));
      },
    });
  };

  const renderField = ({ key, label, type = "text", dir, placeholder, autoComplete, optional }) => (
    <div>
      <label htmlFor={`reg-${key}`} className="mb-1 block text-xs font-bold text-text">
        {label}
        {optional && <span className="mr-1 font-medium opacity-60">(اختياري)</span>}
      </label>
      <input
        id={`reg-${key}`}
        type={type}
        dir={dir}
        autoComplete={autoComplete}
        value={form[key]}
        onChange={setField(key)}
        placeholder={placeholder}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `reg-${key}-error` : undefined}
        className={`${fieldClass(errors[key])} ${dir === "ltr" ? "text-left" : "text-right"}`}
      />
      <FieldError id={`reg-${key}-error`} message={errors[key]} />
    </div>
  );

  return (
    <div className="grid min-h-screen w-full grid-cols-1 bg-bg2 text-text lg:grid-cols-12">
      <section className="flex flex-col justify-center px-5 py-8 sm:px-10 lg:col-span-6 xl:px-16">
        <div className="mx-auto w-full max-w-[430px] text-right">
          <div className="mb-5">
            <h1 className="font-title mb-1 text-2xl font-bold text-text">إنشاء حساب جديد</h1>
            <p className="text-xs font-medium text-text">انضمي إلينا اليوم وابدئي رحلة الاستدامة لملابس أطفالك</p>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-3">
            {[
              { key: "google", label: "جوجل", Icon: FcGoogle },
              { key: "apple", label: "أبل", Icon: FaApple },
            ].map(({ key, label, Icon }) => (
              <button
                key={key}
                type="button"
                disabled
                title="قريباً"
                className="relative flex h-10 cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-border/90 bg-white px-3 text-xs font-bold text-text opacity-60"
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
                <SoonBadge />
              </button>
            ))}
          </div>

          <div className="relative my-4 flex items-center justify-center gap-3">
            <span className="w-full border-t border-border/80" />
            <span className="text-[11px] font-medium whitespace-nowrap text-primary">أو التسجيل بالبريد الإلكتروني</span>
            <span className="w-full border-t border-border/80" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <FormAlert message={serverError} />

            {renderField({ key: "name", label: "الاسم الكامل", placeholder: "سارة المحمود", autoComplete: "name" })}
            {renderField({
              key: "phone",
              label: "رقم الهاتف",
              type: "tel",
              dir: "ltr",
              placeholder: "0933456789",
              autoComplete: "tel",
            })}
            {renderField({
              key: "email",
              label: "البريد الإلكتروني",
              type: "email",
              dir: "ltr",
              placeholder: "name@example.com",
              autoComplete: "email",
            })}
            {renderField({
              key: "address",
              label: "العنوان",
              placeholder: "دمشق، المالكي، شارع ...",
              autoComplete: "street-address",
              optional: true,
            })}

            <div>
              <label htmlFor="reg-password" className="mb-1 block text-xs font-bold text-text">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={setField("password")}
                  placeholder="Password123"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby="reg-password-hint"
                  className={`${fieldClass(errors.password)} pl-10 text-left`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className="absolute top-1/2 left-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-primary"
                >
                  {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>
              <div className="mt-1.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
                {[1, 2, 3, 4].map((bar) => (
                  <span
                    key={bar}
                    className={`h-1 rounded-full transition-colors ${score >= bar ? "bg-primary" : "bg-border"}`}
                  />
                ))}
              </div>
              <p id="reg-password-hint" className="mt-1 text-[10px] font-medium text-text/80">
                {score > 0 && <span className="font-bold">قوة كلمة المرور: {SCORE_LABELS[score]} · </span>}8 خانات على
                الأقل: حرف كبير وحرف صغير ورقم
              </p>
              <FieldError message={errors.password} />
            </div>

            <div>
              <label htmlFor="reg-confirmPassword" className="mb-1 block text-xs font-bold text-text">
                تأكيد كلمة المرور
              </label>
              <input
                id="reg-confirmPassword"
                type={showPassword ? "text" : "password"}
                dir="ltr"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={setField("confirmPassword")}
                placeholder="Password123"
                aria-invalid={Boolean(errors.confirmPassword)}
                className={`${fieldClass(errors.confirmPassword)} text-left`}
              />
              <FieldError message={errors.confirmPassword} />
            </div>

            <div className="pt-0.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-text">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => {
                    setAgreed(e.target.checked);
                    setErrors((prev) => ({ ...prev, terms: undefined }));
                  }}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span>أوافق على الشروط والأحكام وسياسة الخصوصية</span>
              </label>
              <FieldError message={errors.terms} />
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="flex h-11 w-full items-center justify-center gap-2 text-xs font-extrabold shadow-2xs"
            >
              {isPending ? "جاري إنشاء الحساب..." : "إنشاء الحساب ←"}
            </Button>
          </form>

          <p className="mt-4 text-center text-xs font-medium text-primary">
            لديك حساب؟{" "}
            <Link to="/login" state={location.state} className="font-extrabold text-primary hover:underline">
              تسجيل الدخول
            </Link>
          </p>
        </div>
      </section>

      <aside className="relative my-3.5 flex flex-col justify-between overflow-hidden rounded-3xl bg-primary p-6 text-white sm:p-8 lg:col-span-6 lg:ml-3.5 lg:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-80 w-80 rounded-full bg-[#BFEECD33] blur-[128px]"
        />
        <header className="relative z-10 flex items-center gap-3 text-right">
          <div className="h-[40px] rounded-2xl bg-white/5 p-1">
            <img src={leave} alt="" className="h-6 w-10 rounded-xl object-contain pt-[3px]" />
          </div>
          <div>
            <p className="font-title text-lg leading-tight font-bold text-card">شرنقة</p>
            <p className="text-[11px] font-medium text-card/75">ملابس أطفال دائرية ومستدامة</p>
          </div>
        </header>

        <img
          src={motherChildImg}
          alt="أم وطفلها في منصة شرنقة"
          className="aspect-[16/8] w-full object-cover object-top"
        />

        <footer className="relative z-10 pt-2 text-[11px] text-white/70">© 2026 شرنقة لنمط الحياة المستدام</footer>
      </aside>
    </div>
  );
}

export default RegisterPage;
