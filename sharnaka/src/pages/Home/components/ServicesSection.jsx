import React from "react";
import { IoMdPhotos } from "react-icons/io";
import { AiOutlineShop } from "react-icons/ai";
import { MdFindReplace } from "react-icons/md";
import { BsCashStack } from "react-icons/bs";
import { TbHanger2 } from "react-icons/tb";
import SectionHeading from "../../../components/SectionHeading";
import ServiceCard from "./ServiceCard";
import { useNavigate } from "react-router-dom";

const servicesData = [
  {
    id: "box-subscription",
    icon: IoMdPhotos,
    badge: "الأكثر طلباً",
    title: "اشتراك الصناديق",
    description:
      "صندوق ملابس موسمي معقم يصلك بانتظام ويتبدل مجاناً مع كل مرحلة نمو.",
    ctaLabel: "اكتشفي الباقات",
    theme: "mint",
    navPath:"/sub"
  },
  {
    id: "premium-preloved",
    icon: AiOutlineShop,
    badge: "فحص 7 مراحل",
    title: "مستعمل ممتاز",
    description:
      "تسوّقي ماركات أوروبية وعالمية مفحوصة بدقة بحالة كالجديد بأسعار رمزية.",
    ctaLabel: "تصفحي المتجر",
    theme: "sky",
    navPath:"/products"
  },
  {
    id: "size-swap",
    icon: MdFindReplace,
    badge: "مرونة تامة",
    title: "تبادل المقاسات",
    description:
      "كبر قياس طفلك فجأة؟ بدّلي القطع فوراً بالقياس الأكبر بدون دفع ثمن جديد.",
    ctaLabel: "كيف أتبادل؟",
    theme: "coral",
    navPath:"/sell"
  },
  {
    id: "sell-outgrown",
    icon: BsCashStack,
    badge: "كاش أو رصيد",
    title: "بيعي ما كبُر عليه",
    description:
      "أرسلي حقيبة الملابس التي صغرت على طفلك ونحن نتولى الفحص والبيع والتسليم.",
    ctaLabel: "احسبي عائدك",
    theme: "amber",
    navPath:"/sell"
  },
  {
    id: "occasion-rental",
    icon: TbHanger2,
    badge: "للأعياد والحفلات",
    title: "تأجير المناسبات",
    description:
      "فساتين وبدلات فاخرة لليلة واحدة، معقمة وتصل لباب بيتك مع إرجاع ميسّر.",
    ctaLabel: "عرض الخزانة",
    theme: "sky",
    navPath:"/rent"
  },
];
  


function ServicesSection({ services = servicesData, onSelectService }) {
  const navigate = useNavigate();
  return (
    <section className="py-16 lg:py-20 bg-bg2">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          titleTag="h2"
          size="md"
          align="right"
          eyebrow="الخدمات الدائرية المتكاملة"
          eyebrowClass="bg-transparent text-primary px-0 py-0 text-xs font-extrabold"
          title="حلول ذكية لكل مرحلة يمر بها طفلك"
          subtitle="صممنا 5 خدمات متكاملة تضمن حصول طفلك على أجمل الأزياء العالمية النظيفة دون تكديس الخزائن أو الهدر المالي."
          className="mb-10"
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {services.map((service) => (
            <ServiceCard
              key={service.id}
              icon={service.icon}
              badge={service.badge}
              title={service.title}
              description={service.description}
              ctaLabel={service.ctaLabel}
              theme={service.theme}
              // onAction={() => onSelectService?.(service)}
              onAction={()=>navigate(service.navPath)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ServicesSection;