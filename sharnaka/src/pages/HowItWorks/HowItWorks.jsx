import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import { IoMdPhotos } from "react-icons/io";
import { AiOutlineShop } from "react-icons/ai";
import { MdFindReplace } from "react-icons/md";
import { BsCashStack } from "react-icons/bs";
import { TbHanger2 } from "react-icons/tb";
import { LuShieldCheck } from "react-icons/lu";
import SectionHeading from "../../components/SectionHeading";
import HowSection from "../Home/components/HowSection";
import Safety from "../Home/components/Safety";
import { useAuthStore } from "../../Store/auth-store";

// One block per service: what it is, three short steps, and a link to the page.
const SERVICES = [
  {
    id: "subscription",
    icon: IoMdPhotos,
    badge: "الأكثر طلباً",
    title: "اشتراك الصناديق",
    description: "صندوق ملابس معقم يصلك بانتظام ويتجدد مع كل مرحلة نمو لطفلك.",
    steps: ["اختاري الباقة المناسبة لطفلك", "ادفعي الشهر الأول من محفظتك", "استلمي الصندوق حتى باب المنزل"],
    to: "/sub",
    cta: "اكتشفي الباقات",
  },
  {
    id: "store",
    icon: AiOutlineShop,
    badge: "فحص 7 مراحل",
    title: "متجر المستعمل الممتاز",
    description: "ماركات عالمية مفحوصة ومعقمة بحالة كالجديد وبأسعار مناسبة.",
    steps: ["تصفحي القطع وصفّي حسب المقاس والحالة", "أضيفي القطعة إلى السلة", "أكملي الطلب واختاري منطقة التوصيل"],
    to: "/products",
    cta: "تصفحي المتجر",
  },
  {
    id: "exchange",
    icon: MdFindReplace,
    badge: "مرونة تامة",
    title: "تبادل المقاسات",
    description: "كبر طفلك فجأة؟ اطلبي تبديل قطع الصندوق بالمقاس الأكبر من حسابك.",
    steps: ["افتحي صندوقك من صفحة حسابي", "اطلبي تبديل المقاس للقطعة", "نرسل المقاس الجديد ونستلم القديم"],
    to: "/account",
    cta: "اذهبي إلى حسابي",
  },
  {
    id: "sell",
    icon: BsCashStack,
    badge: "رصيد في المحفظة",
    title: "بيعي ما كبُر عليه طفلك",
    description: "أرسلي صور القطع التي صغرت على طفلك، ونحن نفحصها ونضيف قيمتها إلى محفظتك.",
    steps: ["صوّري القطعة واكتبي وصفها", "يراجع فريقنا القطعة ويقيّمها", "تُضاف القيمة إلى محفظتك عند القبول"],
    to: "/sell",
    cta: "ابدئي البيع",
  },
  {
    id: "rent",
    icon: TbHanger2,
    badge: "للأعياد والحفلات",
    title: "تأجير المناسبات",
    description: "فساتين وبدلات فاخرة لأيام المناسبة فقط، معقمة وجاهزة للارتداء.",
    steps: ["اختاري القطعة وتواريخ الاستلام والإرجاع", "ادفعي الإيجار حسب عدد الأيام", "أعيدي القطعة بعد المناسبة ونتولى التعقيم"],
    to: "/rent",
    cta: "عرض قطع التأجير",
  },
];

function ServiceBlock({ service }) {
  const Icon = service.icon;
  return (
    <article
      id={service.id}
      className="flex h-full scroll-mt-24 flex-col justify-between rounded-[26px] border border-border/80 bg-card p-6 text-right shadow-sm"
    >
      <div>
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-pale text-2xl text-olive">
            <Icon aria-hidden="true" />
          </span>
          <span className="rounded-full bg-peach/70 px-3 py-1 text-[11px] font-bold text-peach-ink">
            {service.badge}
          </span>
        </div>

        <h3 className="font-title text-lg font-bold text-text">{service.title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-text/80">{service.description}</p>

        <ol className="mt-5 space-y-2.5">
          {service.steps.map((step, index) => (
            <li key={step} className="flex items-start gap-2.5 text-sm text-text">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-olive text-[11px] font-bold text-white">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <Link
        to={service.to}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-olive px-4 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-primary-deep"
      >
        <span>{service.cta}</span>
        <FaArrowLeft className="h-3 w-3" aria-hidden="true" />
      </Link>
    </article>
  );
}

// "كيف نعمل": a static explainer page with a link to every service.
function HowItWorks() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { hash } = useLocation();

  // Links like /how-it-works#exchange jump to that service block.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" });
  }, [hash]);

  return (
    <div className="bg-bg2">
      {/* Intro */}
      <section className="pt-14 pb-4 lg:pt-20">
        <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
          <nav aria-label="مسار التنقل" className="mb-6 text-xs font-bold text-text/70">
            <Link to="/" className="hover:text-primary">
              الرئيسية
            </Link>
            <span className="mx-2" aria-hidden="true">
              /
            </span>
            <span className="text-text">كيف نعمل؟</span>
          </nav>

          <SectionHeading
            titleTag="h1"
            size="md"
            align="right"
            eyebrow={
              <span className="flex items-center gap-1.5">
                <LuShieldCheck className="h-4 w-4" aria-hidden="true" />
                فحص وتعقيم لكل قطعة
              </span>
            }
            eyebrowClass="bg-cream border border-sand-line text-olive"
            title="كيف تعمل شرنقة؟"
            subtitle="خزانة دائرية لطفلك: اشتراك وشراء وبيع وتأجير وتبديل مقاسات، كلها من مكان واحد، والدفع من محفظتك في الموقع."
          />
        </div>
      </section>

      <HowSection className="!pt-10" />

      {/* Services */}
      <section className="py-12 lg:py-16">
        <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
          <SectionHeading
            titleTag="h2"
            size="md"
            align="right"
            eyebrow="خدماتنا خطوة بخطوة"
            eyebrowClass="bg-transparent text-primary px-0 py-0 text-xs font-extrabold"
            title="اختاري الخدمة التي تناسبك"
            className="mb-10"
          />
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <ServiceBlock key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      <Safety />

      {/* Final call to action */}
      <section className="pb-16 lg:pb-24">
        <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[34px] bg-olive px-6 py-10 text-white shadow-md sm:px-10 lg:flex-row lg:items-center lg:px-14">
            <div className="text-right">
              <h2 className="font-title text-2xl font-bold sm:text-3xl">جاهزة لتبدئي؟</h2>
              <p className="mt-2 max-w-xl text-sm text-white/80">
                {isAuthenticated
                  ? "اختاري باقة لطفلك واستلمي أول صندوق معقم حتى باب المنزل."
                  : "أنشئي حسابك المجاني، أضيفي ملف طفلك، واختاري الخدمة التي تناسبك."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to={isAuthenticated ? "/sub" : "/register"}
                className="inline-flex items-center gap-2 rounded-2xl bg-terracotta px-7 py-3 text-sm font-extrabold text-white transition-colors hover:bg-rose-ink"
              >
                {isAuthenticated ? "اختاري باقتك" : "إنشاء حساب"}
                <FaArrowLeft className="h-3 w-3" aria-hidden="true" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center rounded-2xl border border-white/30 px-7 py-3 text-sm font-extrabold text-white transition-colors hover:bg-white/10"
              >
                تصفحي المتجر
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HowItWorks;
