import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { LuShieldCheck, LuLogIn } from "react-icons/lu";
import Button from "../../components/Button";
import login from "../../assets/login.png";
import { useLogin } from "../../hooks/use-auth";
import { useLocation, useNavigate } from "react-router-dom";
import { getRedirectTarget } from "../../lib/navigation";
import { getErrorMessage } from "../../lib/errors";
function getPasswordStrengthLabel(password) {
  if (!password) return null;
  const hasMinLength = password.length >= 8;
  const hasLetter = /[A-Za-z\u0600-\u06FF]/.test(password);
  const hasNumber = /\d/.test(password);

  if (hasMinLength && hasLetter && hasNumber) {
    return { text: "قوة كلمة المرور: ممتازة", colorClass: "text-[#1E8349]" };
  }
  if (password.length >= 6) {
    return { text: "قوة كلمة المرور: متوسطة", colorClass: "text-[#b87d28]" };
  }
  return { text: "قوة كلمة المرور: ضعيفة", colorClass: "text-[#c25934]" };
}

function LoginPage({
  onLoginSuccess,
  onForgotPassword,
  onRegisterClick,
  onOAuthLogin,
}) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const { mutate: loginMutate, isPending } = useLogin();

  const isAccountVerified =
    identifier.trim().includes("@") || /^\+?\d{8,15}$/.test(identifier.trim());
  const passwordStrength = getPasswordStrengthLabel(password);

  const navigate = useNavigate();
  const location = useLocation();

  const handleRegisterNavigate = () => {
    if (onRegisterClick) {
      onRegisterClick();
    } else {
      // Keep state.from, so register also returns to the page that asked for login.
      navigate("/register", { state: location.state });
    }
  };
  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!identifier.trim() || !password) {
      setErrorMessage(
        "يرجى إدخال البريد الإلكتروني أو رقم الهاتف وكلمة المرور.",
      );
      return;
    }

    const payload = {
      identifier: identifier.trim(),
      password,
    };

    loginMutate(payload, {
      // The session is already stored by useLogin (auth store).
      onSuccess: (result) => {
        onLoginSuccess?.({
          ...result,
          rememberMe,
        });

        let target;
        if (result?.user?.role === "ADMIN") {
          const from = getRedirectTarget(location.state, "/admin");
          target = from.startsWith("/admin") ? from : "/admin";
        } else {
          target = getRedirectTarget(location.state, "/account");
          if (target.startsWith("/admin")) target = "/account";
        }
        navigate(target, { replace: true });
      },
      onError: (err) => {
        setErrorMessage(
          getErrorMessage(err, "تعذر تسجيل الدخول، يرجى التحقق من البيانات."),
        );
      },
    });
  };

  return (
    <div
      dir="rtl"
      className="relative flex min-h-screen w-full items-center justify-center overflow-x-hidden bg-primary text-text lg:justify-start"
    >
      {/* Ready Background Image (Unmodified) */}
      <img
        src={login}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-left"
      />
      {/* <img
        src={login22}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-center"
      /> */}

      {/* Form Card Over Image */}
      <main className="relative z-10 flex w-full max-w-[1216px] justify-center px-4 py-12 sm:px-6 lg:mx-auto lg:justify-start lg:px-16 lg:pt-24">
        <div className="w-full max-w-[440px] rounded-[28px] border border-border/80 bg-bg2/98 p-6 shadow-md backdrop-blur-xs sm:p-7">
          {/* Card Header */}
          <div className="mb-5 text-center">
            <div className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-bg2 px-3 py-1 text-[11px] font-bold text-primary">
              <span
                className="h-1.5 w-1.5 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span>بوابة الآباء والأمهات الواعية</span>
            </div>

            <h1 className="font-title mb-1 text-xl font-bold text-text sm:text-2xl">
              تسجيل الدخول إلى حسابك
            </h1>
            <p className="text-xs font-medium text-text">
              أدخلي بياناتك لمتابعة صندوق ملابس طفلك ومواعيد التبديل.
            </p>
          </div>

          {/* Social Login Row */}
          <div className="mb-4 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onOAuthLogin?.("google")}
              className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border/90 bg-white px-3 text-xs font-bold text-text transition-colors hover:bg-surface"
            >
              <FcGoogle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>حساب Google</span>
            </button>

            <button
              type="button"
              onClick={() => onOAuthLogin?.("apple")}
              className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border/90 bg-white px-3 text-xs font-bold text-text transition-colors hover:bg-surface"
            >
              <FaApple
                className="h-4 w-4 shrink-0 text-text"
                aria-hidden="true"
              />
              <span>حساب Apple</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative my-4 flex items-center justify-center">
            <span className="w-full border-t border-border/80" />
            <span className="bg-white px-3 text-[11px] font-medium whitespace-nowrap text-text">
              أو باستخدام بيانات الحساب
            </span>
            <span className="w-full border-t border-border/80" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4 text-right">
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-[#f3c6c2] bg-[#fff2f0] px-3 py-2 text-xs font-bold text-[#c25934]"
              >
                {errorMessage}
              </div>
            )}

            {/* Email or Phone */}
            <div>
              <label
                htmlFor="login-identifier"
                className="mb-1.5 block text-xs font-bold text-text"
              >
                البريد الإلكتروني أو رقم الهاتف
              </label>
              <div className="relative">
                <input
                  id="login-identifier"
                  type="text"
                  dir="ltr"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="nour.alzahra@example.com"
                  className="h-10 w-full rounded-xl border border-border/90 bg-[#f8faf9] pr-9 pl-3 text-left text-xs font-medium text-text placeholder:text-text/60 focus:border-primary focus:bg-white focus:outline-none"
                />
              </div>
              {isAccountVerified && (
                <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-primary">
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-bg2"
                    aria-hidden="true"
                  />
                  <span>تم التحقق من الحساب المسجل</span>
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="login-password"
                className="mb-1.5 block text-xs font-bold text-text"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="h-10 w-full rounded-xl border border-border/90 bg-[#f8faf9] pr-9 pl-3 text-left text-xs font-medium text-text placeholder:text-text/60 focus:border-primary focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                  }
                  className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-text hover:text-text"
                >
                  {showPassword ? (
                    <FiEyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <FiEye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] font-medium">
                {passwordStrength ? (
                  <span className={`font-bold ${passwordStrength.colorClass}`}>
                    {passwordStrength.text}
                  </span>
                ) : (
                  <span />
                )}
                <span className="text-text">
                  ٨ خانات على الأقل: حرف كبير وحرف صغير ورقم
                </span>
              </div>
            </div>

            {/* Remember Me + Forgot Password */}
            <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
              <label className="flex cursor-pointer items-center gap-2 font-semibold text-text/85">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-primary"
                />
                <span>تذكرني على هذا الجهاز</span>
              </label>

              <button
                type="button"
                onClick={() => onForgotPassword?.()}
                className="cursor-pointer font-bold text-primary hover:underline"
              >
                نسيت كلمة المرور؟
              </button>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isPending}
              radius="rounded-xl"
              className="flex h-11 w-full items-center justify-center gap-2 !border-transparent !bg-primary text-xs font-extrabold !text-white shadow-2xs transition-colors hover:!bg-[#186b3b] disabled:opacity-60"
            >
              <LuLogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{isPending ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}</span>
            </Button>
          </form>

          {/* Footer Links & Privacy Badge */}
          <div className="mt-5 space-y-3 border-t border-border/60 pt-4 text-center">
            <p className="text-xs font-medium text-text">
              ليس لديك حساب بعد؟{" "}
              <button
                type="button"
                onClick={handleRegisterNavigate}
                className="cursor-pointer font-extrabold text-primary hover:underline"
              >
                أنشئي حساباً جديداً مجاناً
              </button>
            </p>

            <div className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#f4f8f6] px-3 py-1.5 text-[10px] font-semibold text-text">
              <LuShieldCheck
                className="h-3.5 w-3.5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <span>
                بياناتك وبيانات أطفالك مشفرة ومحمية بالكامل وفق معايير الخصوصية
              </span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default LoginPage;
