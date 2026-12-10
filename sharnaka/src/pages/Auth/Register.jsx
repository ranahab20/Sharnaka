import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import { FiEye, FiEyeOff, FiUser, FiMail } from "react-icons/fi";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/Button";
import motherChildImg from "../../assets/mother.png";
import leave from "../../assets/Container.png";
import { useRegister } from "../../hooks/use-auth";
import { getRedirectTarget } from "../../lib/navigation";
import { getErrorMessage } from "../../lib/errors";

// Backend rule: at least 8 characters with an upper-case letter, a lower-case letter and a digit.
const isStrongPassword = (value) =>
  value.length >= 8 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\d/.test(value);

function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "" };

  let score = 0;
  if (password.length >= 6) score += 1;
  if (password.length >= 8) score += 1;
  if (/[A-Za-z\u0600-\u06FF]/.test(password) && /\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9\u0600-\u06FF]/.test(password)) score += 1;

  if (score >= 4) return { score: 4, label: "قوة كلمة المرور: ممتازة" };
  if (score >= 2) return { score: 2, label: "قوة كلمة المرور: متوسطة" };
  return { score: 1, label: "قوة كلمة المرور: ضعيفة" };
}

function RegisterPage({
  onRegisterSuccess,
  onLoginClick,
  onOAuthRegister,
  onPrivacyClick,
  onTermsClick,
}) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isPhoneValid = /^\+?\d{8,15}$/.test(phone.trim());
  const passwordStrength = getPasswordStrength(password);
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const { mutate: registerMutate, isPending } = useRegister();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLoginNavigate = () => {
    if (onLoginClick) {
      onLoginClick();
    } else {
      // Keep state.from, so login also returns to the page that asked for it.
      navigate("/login", { state: location.state });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!fullName.trim() || !phone.trim() || !email.trim() || !password) {
      setErrorMessage("يرجى تعبئة جميع الحقول المطلوبة.");
      return;
    }

    if (!isPhoneValid) {
      setErrorMessage("رقم الهاتف غير صالح. أدخلي من 8 إلى 15 رقماً.");
      return;
    }

    if (!isStrongPassword(password)) {
      setErrorMessage(
        "كلمة المرور يجب أن تكون 8 خانات على الأقل وتحتوي على حرف كبير وحرف صغير ورقم.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("كلمة المرور وتأكيد كلمة المرور غير متطابقين.");
      return;
    }

    if (!agreedToTerms) {
      setErrorMessage("يرجى الموافقة على الشروط والأحكام وسياسة الخصوصية.");
      return;
    }

    const payload = {
      name: fullName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      password,
      confirmPassword,
    };

    registerMutate(payload, {
      // useRegister stores the user and both tokens in the auth store.
      onSuccess: (result) => {
        onRegisterSuccess?.(result);
        let target = getRedirectTarget(location.state, "/account");
        if (target.startsWith("/admin")) target = "/account";
        navigate(target, { replace: true });
      },
      onError: (err) => {
        setErrorMessage(
          getErrorMessage(err, "تعذر إنشاء الحساب، يرجى المحاولة مرة أخرى."),
        );
      },
    });
  };

  return (
    <div
      dir="ltr"
      className="grid min-h-screen w-full grid-cols-1 bg-bg2 text-text lg:grid-cols-12"
    >
      {/* Right Column in RTL: Registration Form */}
      <section className="flex flex-col justify-center px-5 py-8 sm:px-10 lg:col-span-6 xl:px-16">
        <div className="mx-auto w-full max-w-[430px] text-right">
          {/* Heading */}
          <div className="mb-5">
            <h1 className="font-title mb-1 text-2xl font-bold text-text">
              إنشاء حساب جديد
            </h1>
            <p className="text-xs font-medium text-text">
              انضمي إلينا اليوم وابدئي رحلة الاستدامة لملابس أطفالك
            </p>
          </div>

          {/* OAuth Buttons */}
          <div className="mb-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onOAuthRegister?.("google")}
              className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border/90 bg-bg px-3 text-xs font-bold text-text transition-colors hover:bg-surface"
            >
              <FcGoogle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>جوجل</span>
            </button>

            <button
              type="button"
              onClick={() => onOAuthRegister?.("apple")}
              className="flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border border-border/90 bg-bg px-3 text-xs font-bold text-text transition-colors hover:bg-surface"
            >
              <FaApple
                className="h-4 w-4 shrink-0 text-text"
                aria-hidden="true"
              />
              <span>أبل</span>
            </button>
          </div>

          {/* Divider */}
          <div className="relative my-4 flex items-center justify-center">
            <span className="w-full border-t border-border/80" />
            <span className="bg-bg px-3 text-[11px] font-medium whitespace-nowrap text-primary">
              أو التسجيل بالبريد الإلكتروني
            </span>
            <span className="w-full border-t border-border/80" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {errorMessage && (
              <div
                role="alert"
                className="rounded-xl border border-[#f3c6c2] bg-[#fff2f0] px-3 py-2 text-xs font-bold text-[#c25934]"
              >
                {errorMessage}
              </div>
            )}

            {/* Full Name */}
            <div>
              <label
                htmlFor="reg-fullname"
                className="mb-1 block text-xs font-bold text-text"
              >
                الاسم الكامل
              </label>
              <div className="relative">
                <input
                  id="reg-fullname"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="سارة المحمود"
                  className="h-10 w-full rounded-xl border border-border/90 bg-[#f8faf9] pr-3 pl-9 text-right text-xs font-medium text-text placeholder:text-primary/60 focus:border-[#1E8349] focus:bg-white focus:outline-none"
                />
                <FiUser
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-primary"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="reg-phone"
                className="mb-1 block text-xs font-bold text-text"
              >
                رقم الهاتف
              </label>
              <div className="relative">
                <input
                  id="reg-phone"
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0933456789"
                  className="h-10 w-full rounded-xl border border-border/90 bg-[#f8faf9] pr-3 pl-9 text-left text-xs font-medium text-text placeholder:text-primary/60 focus:border-[#1E8349] focus:bg-white focus:outline-none"
                />
               
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="reg-email"
                className="mb-1 block text-xs font-bold text-text"
              >
                البريد الإلكتروني
              </label>
              <div className="relative">
                <input
                  id="reg-email"
                  type="email"
                  dir="ltr"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="sarah.mahmoud@example.com"
                  className="h-10 w-full rounded-xl border border-[#1E8349] bg-white pr-3 pl-9 text-left text-xs font-medium text-text placeholder:text-primary/60 focus:border-[#1E8349] focus:outline-none"
                />
                <FiMail
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-primary"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="reg-password"
                className="mb-1 block text-xs font-bold text-text"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password123!"
                  className="h-10 w-full rounded-xl border border-border/90 bg-[#f8faf9] pr-3 pl-9 text-left text-xs font-medium text-text placeholder:text-primary/60 focus:border-[#1E8349] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"
                  }
                  className="absolute top-1/2 left-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center text-primary hover:text-text"
                >
                  {showPassword ? (
                    <FiEyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <FiEye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Password Strength Bars + Label */}
              <div className="mt-1.5">
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((bar) => (
                    <span
                      key={bar}
                      className={`h-1 rounded-full transition-colors ${
                        passwordStrength.score >= bar
                          ? "bg-[#1E8349]"
                          : "bg-border"
                      }`}
                    />
                  ))}
                </div>
                {passwordStrength.label && (
                  <p className="mt-1 text-[10px] font-bold text-primary">
                    {passwordStrength.label}
                  </p>
                )}
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="reg-confirm-password"
                className="mb-1 block text-xs font-bold text-text"
              >
                تأكيد كلمة المرور
              </label>
              <div className="relative">
                <input
                  id="reg-confirm-password"
                  type={showPassword ? "text" : "password"}
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Password123!"
                  className={`h-10 w-full rounded-xl border bg-white pr-3 pl-9 text-left text-xs font-medium text-text placeholder:text-primary/60 focus:outline-none ${
                    passwordsMismatch
                      ? "border-[#c25934]"
                      : "border-border/90 bg-[#f8faf9] focus:border-[#1E8349]"
                  }`}
                />
                
              </div>
              {passwordsMismatch && (
                <p className="mt-1 text-[10px] font-bold text-[#c25934]">
                  كلمة المرور غير متطابقة
                </p>
              )}
            </div>

            {/* Terms Checkbox */}
            <div className="pt-0.5">
              <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-text">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-[#1E8349]"
                />
                <span>أوافق على الشروط والأحكام وسياسة الخصوصية</span>
              </label>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={isPending}
              radius="rounded-xl"
              className="flex h-11 w-full items-center justify-center gap-2 !border-transparent !bg-primary text-xs font-extrabold !text-white shadow-2xs transition-colors hover:!bg-[#186b3b] disabled:opacity-60"
            >
              <span>
                {isPending ? "جاري إنشاء الحساب..." : "إنشاء الحساب ←"}
              </span>
            </Button>
          </form>

          {/* Login Link */}
          <p className="mt-4 text-center text-xs font-medium text-primary">
            لديك حساب؟{" "}
            <button
              type="button"
              onClick={handleLoginNavigate}
              className="cursor-pointer font-extrabold text-primary hover:underline"
            >
              تسجيل الدخول
            </button>
          </p>
        </div>
      </section>

      {/* Left Column in RTL: Brand Panel (#0F3B25 + #BFEECD33 Blur 128px) */}
      <aside className="relative my-3.5 flex flex-col justify-between overflow-hidden rounded-3xl bg-primary p-6 text-white sm:p-8 lg:col-span-6 lg:p-10">
        {/* Ambient Glow Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-20 h-80 w-80 rounded-full bg-[#BFEECD33] blur-[128px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-20 h-96 w-96 rounded-full bg-[#BFEECD33] blur-[128px]"
        />

        {/* Top Brand Header (PNG Logo from assets) */}
        <header className="relative z-10 flex items-center justify-end gap-3 text-right">
          <div>
            <p className="font-title text-lg leading-tight font-bold text-card">
              شرنقة
            </p>
            <p className="text-[11px] font-medium text-card/75">
              ملابس أطفال دائرية ومستدامة
            </p>
          </div>
          <div className="h-[40px] rounded-2xl bg-white/5 p-1">
            <img
              src={leave}
              alt="شرنقة"
              className="h-6 w-10 rounded-xl object-contain pt-[3px]"
            />
          </div>
        </header>

        {/* Center Content: Mother & Child Image */}
        <img
          src={motherChildImg}
          alt="أم وطفلها في منصة شرنقة"
          className="aspect-[16/8] w-full object-cover object-top"
        />

        {/* Footer */}
        <footer className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] text-white/70">
          <span>© 2026 شرنقة لنمط الحياة المستدام</span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onPrivacyClick?.()}
              className="cursor-pointer hover:text-white"
            >
              الخصوصية
            </button>
            <button
              type="button"
              onClick={() => onTermsClick?.()}
              className="cursor-pointer hover:text-white"
            >
              الشروط
            </button>
          </div>
        </footer>
      </aside>
    </div>
  );
}

export default RegisterPage;
