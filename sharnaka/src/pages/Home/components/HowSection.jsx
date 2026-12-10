import { CgBoy } from "react-icons/cg";
import { HiOutlineArchiveBox } from "react-icons/hi2";
import { MdSwapHoriz } from "react-icons/md";
import { FiRefreshCw } from "react-icons/fi";
import SectionHeading from "../../../components/SectionHeading";

const STEPS = [
  {
    id: "step-1",
    number: "01",
    icon: CgBoy,
    title: "أنشئي ملف طفلك",
    description:
      "سجلي عمر طفلك، مقاسه الحالي، وأسلوب ملابسه المفضل في أقل من دقيقتين لنخصص له الخزانة الأنسب.",
    footerNote: "تخصيص كامل 100%",
    circleClass: "bg-[#F3C2A7B0] text-[#2b6e52] dark:bg-[#F3C2A7]",
    iconClass: "text-[#2b6e52] dark:text-[#7fd1ad]",
    footerClass: "text-[#2b6e52] dark:text-[#7fd1ad]",
  },
  {
    id: "step-2",
    number: "02",
    icon: HiOutlineArchiveBox,
    title: "استلمي الصندوق المعقم",
    description:
      "تصلك قطع منسقة ومغلفة طبياً بعناية حتى باب منزلك في دمشق وكافة المحافظات السورية مع شهادة فحص.",
    footerNote: "توصيل سريع ومغلق",
    circleClass: "bg-[#F3C2A7B0] text-[#267396] dark:bg-[#F3C2A7]",
    iconClass: "text-[#267396] dark:text-[#7cc3e3]",
    footerClass: "text-[#267396] dark:text-[#7cc3e3]",
  },
  {
    id: "step-3",
    number: "03",
    icon: MdSwapHoriz,
    title: "بدّلي عند طفرة النمو",
    description:
      "كبر قياس طفلك؟ اضغطي زراً واحداً بالتطبيق لنرسل المقاس الجديد ونستلم المقاس الأصغر بنفس اللحظة.",
    footerNote: "تبادل سلس وبلا عناء",
    circleClass: "bg-[#F3C2A7B0] text-[#9e472a] dark:bg-[#F3C2A7]",
    iconClass: "text-[#9e472a] dark:text-[#f0a48c]",
    footerClass: "text-[#9e472a] dark:text-[#f0a48c]",
  },
  {
    id: "step-4",
    number: "04",
    icon: FiRefreshCw,
    title: "أعيدي واكسبي رصيداً",
    description:
      "أعيدي الملابس التي زادت عن حاجتك واحصلي على رصيد فوري لمحفظتك لشراء أو استئجار ملابس جديدة.",
    footerNote: "دورة مستدامة مريحة",
    circleClass: "bg-[#F3C2A7B0] text-[#9a6b1f] dark:bg-[#F3C2A7]",
    iconClass: "text-[#9a6b1f] dark:text-[#e5bd72]",
    footerClass: "text-[#9a6b1f] dark:text-[#e5bd72]",
  },
];

function How({ steps = STEPS, id, className = "" }) {
  return (
    <section id={id} className={`bg-bg2 py-16 lg:py-24 ${className}`}>
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <SectionHeading
          titleTag="h2"
          size="md"
          align="center"
          eyebrow="بساطة لا مثيل لها"
          eyebrowClass="bg-transparent text-stone px-0 py-0 text-xs font-bold"
          title='كيف تعمل منصة "شرنقة"؟'
          subtitle="أربع خطوات بسيطة تضمن لطفلك دوام التجدد وتمنحك راحة البال الكاملة من مشاوير التسوق المرهقة."
          className="mb-14 [&_p]:max-w-2xl"
        />

        <div className="grid grid-cols-1 gap-8 pt-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((step) => {
            const IconComponent = step.icon;

            return (
              <article
                key={step.id}
                className="relative flex h-full flex-col justify-between rounded-[26px] border border-border/80 bg-card px-6 pt-8 pb-6 text-right shadow-sm transition-transform duration-200 hover:-translate-y-1"
              >
                {/* Step Number Circle on Left Edge */}
                <div
                  aria-hidden="true"
                  className={`font-title absolute -top-6 right-4 flex h-18 w-18 items-center justify-center rounded-full text-2xl font-bold shadow-xs sm:h-20 sm:w-20 sm:text-[26px] ${step.circleClass}`}
                >
                  {step.number}
                </div>

                <div>
                  {/* Step Icon on Right Side (in RTL) */}
                  <div
                    className={`mb-4 flex justify-end text-2xl ${step.iconClass}`}
                  >
                    <IconComponent aria-hidden="true" />
                  </div>

                  {/* Step Title & Description via SectionHeading */}
                  <SectionHeading
                    titleTag="h3"
                    size="sm"
                    align="right"
                    title={step.title}
                    subtitle={step.description}
                    className="gap-2 [&>h3]:font-bold [&>p]:text-xs [&>p]:leading-relaxed sm:[&>p]:text-[13px]"
                  />
                </div>

                {/* Bottom Colored Highlight Label */}
                <div className="mt-6 pt-2">
                  <span
                    className={`text-xs font-extrabold ${step.footerClass}`}
                  >
                    {step.footerNote}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default How;
