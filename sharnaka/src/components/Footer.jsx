import React, { useState } from "react";
import { GiThreeLeaves } from "react-icons/gi";
import { FiMessageSquare } from "react-icons/fi";
import { BiMessageDetail } from "react-icons/bi";
import { MdOutlineSanitizer } from "react-icons/md";
import Button from "./Button";

const SERVICES_LINKS = [
  { label: "صناديق الاشتراكات الذكية", href: "#subscriptions" },
  { label: "متجر القطع المعتمدة", href: "#store" },
  { label: "برنامج التبديل والبيع", href: "#swap" },
  { label: "تأجير المناسبات والأعياد", href: "#rentals" },
  { label: "معايير النظافة والجودة", href: "#hygiene" },
];

const SUPPORT_LINKS = [
  { label: "الأسئلة الشائعة", href: "#faq" },
  { label: "الشحن والتوصيل في سوريا", href: "#shipping" },
  { label: "دليل القياسات والمراحل", href: "#size-guide" },
  { label: "تواصل معنا", href: "#contact" },
  { label: "الشروط وسياسة الخصوصية", href: "#terms" },
];

const SOCIAL_ITEMS = [
  { id: "eco", label: "الاستدامة", icon: GiThreeLeaves, href: "#" },
  { id: "chat", label: "المحادثة", icon: FiMessageSquare, href: "#" },
  { id: "support", label: "الدعم", icon: BiMessageDetail, href: "#" },
];

function Footer({ onSubscribe }) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    onSubscribe?.(email.trim());
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-bg pt-16 pb-10 text-text">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Top 4-Column Grid (RTL: Right to Left) */}
        <div className="grid grid-cols-1 gap-10 pb-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Column 1 (Rightmost in RTL): Brand Info & Sanitization Pill */}
          <div className="flex flex-col items-start text-right lg:col-span-4">
            <a
              href="/"
              className="font-title mb-3 text-2xl font-bold text-primary transition-opacity hover:opacity-90"
            >
              ما كبرت
            </a>
            <p className="mb-5 max-w-sm text-xs leading-relaxed font-medium text-muted sm:text-[13px]">
              المنصة الدائرية الأولى في سوريا لرعاية وتبادل وتأجير ملابس
              الأطفال. نضمن لطفلك أناقة مستدامة وفحصاً معقماً 100% يوفر
              ميزانيتكم ويحمي البيئة.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#c9ebd8] px-4 py-1.5 text-[11px] font-extrabold text-[#26694d]">
              <MdOutlineSanitizer
                className="h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>فحص معقّم ومعتمد بنسبة 100%</span>
            </div>
          </div>

          {/* Column 2: Services & Sections */}
          <div className="text-right lg:col-span-2">
            <h3 className="font-title mb-4 text-sm font-bold text-text">
              الخدمات والأقسام
            </h3>
            <ul className="space-y-2.5 text-xs font-medium text-muted sm:text-[13px]">
              {SERVICES_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="transition-colors duration-200 hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Service */}
          <div className="text-right lg:col-span-2">
            <h3 className="font-title mb-4 text-sm font-bold text-text">
              خدمة العملاء
            </h3>
            <ul className="space-y-2.5 text-xs font-medium text-muted sm:text-[13px]">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="transition-colors duration-200 hover:text-primary"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 (Leftmost in RTL): Family Newsletter & Social Icons */}
          <div className="text-right lg:col-span-4">
            <h3 className="font-title mb-3 text-sm font-bold text-text">
              النشرة العائلية
            </h3>
            <p className="mb-4 text-xs leading-relaxed font-medium text-muted sm:text-[13px]">
              اشتركوا لتصلكم نصائح الأمهات وأحدث القطع الواصلة لكل مرحلة عمرية.
            </p>

            <form
              onSubmit={handleSubmit}
              className="flex items-center rounded-2xl border border-border/80 bg-white p-1.5 shadow-xs focus-within:border-primary"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder="بريدك الإلكتروني..."
                aria-label="بريدك الإلكتروني"
                className="w-full bg-transparent px-3 py-1.5 text-right text-xs text-text placeholder:text-muted/70 focus:outline-none"
              />
              <Button
                type="submit"
                radius="rounded-xl"
                className="shrink-0 !px-4 !py-2 text-xs font-bold"
              >
                اشتراك
              </Button>
            </form>

            {subscribed && (
              <p className="mt-2 text-[11px] font-bold text-primary">
                شكراً لاشتراكك في النشرة العائلية!
              </p>
            )}

            {/* Circular Light-Blue Social Buttons */}
            <div className="mt-5 flex items-center gap-3">
              {SOCIAL_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    aria-label={item.label}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dff1fb] text-text/80 transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary hover:text-white"
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Divider & Copyright Bar */}
        <div className="flex flex-col-reverse items-center justify-between gap-4 border-t border-border pt-6 text-[11px] font-medium text-muted sm:flex-row">
          <p className="text-center sm:text-right">
            © 2025 ما كبرت (Ma Kabert). جميع الحقوق محفوظة • معاً لأجل جيل واعٍ
            وبيئة مستدامة
          </p>

          <div className="flex items-center gap-6">
            <a href="#privacy" className="transition-colors hover:text-primary">
              سياسة الخصوصية
            </a>
            <a
              href="#terms-of-use"
              className="transition-colors hover:text-primary"
            >
              شروط الاستخدام
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
