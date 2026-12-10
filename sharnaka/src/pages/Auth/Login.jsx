import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { LuShieldCheck, LuLogIn } from "react-icons/lu";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import login from "../../assets/login.png";
import { useLogin } from "../../hooks/use-auth";
import { getErrorMessage } from "../../lib/errors";
import { FieldError, FormAlert, SoonBadge } from "./auth-ui";
import { fieldClass, targetAfterAuth } from "./auth-helpers";

function validate({ identifier, password }) {
  const errors = {};
  if (!identifier.trim()) errors.identifier = "يرجى إدخال البريد الإلكتروني أو رقم الهاتف.";
  if (!password) errors.password = "يرجى إدخال كلمة المرور.";
  return errors;
}

function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");

  const { mutate: loginMutate, isPending } = useLogin();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = (event) => {
    event.preventDefault();
    setServerError("");
    const nextErrors = validate({ identifier, password });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    loginMutate(
      { identifier: identifier.trim(), password },
      {
        // useLogin already stored the session in the auth store.
        onSuccess: (result) => {
          navigate(targetAfterAuth(result?.user, location.state), { replace: true });
        },
        onError: (err) => {
          setServerError(getErrorMessage(err, "تعذر تسجيل الدخول، يرجى التحقق من البيانات."));
        },
      },
    );
  };

  const clearError = (key) => setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-primary text-text lg:justify-start">
      <img
        src={login}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-left"
      />

      <main className="relative z-10 flex w-full max-w-[1216px] justify-center px-4 py-12 sm:px-6 lg:mx-auto lg:justify-start lg:px-16 lg:pt-24">
        <div className="w-full max-w-[440px] rounded-[28px] border border-border/80 bg-bg2 p-6 shadow-md sm:p-7">
          <div className="mb-5 text-center">
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span>بوابة الآباء والأمهات الواعية</span>
            </div>
            <h1 className="font-title mb-1 text-xl font-bold text-text sm:text-2xl">تسجيل الدخول إلى حسابك</h1>
            <p className="text-xs font-medium text-text">
              أدخلي بياناتك لمتابعة صندوق ملابس طفلك ومواعيد التبديل.
            </p>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-2.5">
            {[
              { key: "google", label: "حساب Google", Icon: FcGoogle },
              { key: "apple", label: "حساب Apple", Icon: FaApple },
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
            <span className="text-[11px] font-medium whitespace-nowrap text-text">أو باستخدام بيانات الحساب</span>
            <span className="w-full border-t border-border/80" />
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 text-right">
            <FormAlert message={serverError} />

            <div>
              <label htmlFor="login-identifier" className="mb-1.5 block text-xs font-bold text-text">
                البريد الإلكتروني أو رقم الهاتف
              </label>
              <input
                id="login-identifier"
                type="text"
                dir="ltr"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  clearError("identifier");
                }}
                aria-invalid={Boolean(errors.identifier)}
                aria-describedby={errors.identifier ? "login-identifier-error" : undefined}
                placeholder="name@example.com"
                className={`${fieldClass(errors.identifier)} text-left`}
              />
              <FieldError id="login-identifier-error" message={errors.identifier} />
            </div>

            <div>
              <label htmlFor="login-password" className="mb-1.5 block text-xs font-bold text-text">
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError("password");
                  }}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "login-password-error" : undefined}
                  placeholder="••••••••"
                  className={`${fieldClass(errors.password)} pr-10 text-left`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                  className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-text"
                >
                  {showPassword ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
                </button>
              </div>
              <FieldError id="login-password-error" message={errors.password} />
            </div>

            <div className="flex items-center justify-end text-xs">
              <button
                type="button"
                disabled
                title="قريباً"
                className="inline-flex cursor-not-allowed items-center gap-1.5 font-bold text-primary opacity-60"
              >
                نسيت كلمة المرور؟
                <SoonBadge inline />
              </button>
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="flex h-11 w-full items-center justify-center gap-2 text-xs font-extrabold shadow-2xs"
            >
              <LuLogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isPending ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}</span>
            </Button>
          </form>

          <div className="mt-5 space-y-3 border-t border-border/60 pt-4 text-center">
            <p className="text-xs font-medium text-text">
              ليس لديك حساب بعد؟{" "}
              <Link
                to="/register"
                state={location.state}
                className="font-extrabold text-primary hover:underline"
              >
                أنشئي حساباً جديداً مجاناً
              </Link>
            </p>
            <div className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[10px] font-semibold text-text">
              <LuShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
              <span>بياناتك وبيانات أطفالك مشفرة ومحمية بالكامل وفق معايير الخصوصية</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
