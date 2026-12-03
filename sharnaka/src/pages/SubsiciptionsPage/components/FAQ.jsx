import React, { useState } from "react";
import {
  LuSmile,
  LuRefreshCw,
  LuSprayCan,
  LuChevronDown,
} from "react-icons/lu";
import SectionHeading from "../../../components/SectionHeading";

const DEFAULT_FAQ_ITEMS = [
  {
    id: "stains_and_wear",
    icon: "smile",
    question: "ماذا لو اتسخت إحدى القطع ببقع صعبة أو تمزقت أثناء لعب طفلي؟",
    answer:
      'لا داعي للقلق إطلاقاً! نحن ندرك تماماً طبيعة الأطفال وفوضاهم الجميلة أثناء الأكل والاستكشاف. جميع باقات "شرنقة" تتضمن تأمين الاستخدام الطبيعي بنسبة 100%. لن تدفعي أي غرامة مقابل بقع الطعام، ألوان الرسم، أو تآكل الركبتين العادي. فريقنا المتخصص يتولى إزالة البقع وإصلاح القطع باحترافية.',
  },
  {
    id: "size_swap_growth",
    icon: "swap",
    question: "كيف يتم تبديل المقاس عندما يمر طفلي بطفرة نمو مفاجئة؟",
    answer:
      "يمكنك طلب تبديل المقاس مباشرة من حسابك أو عبر فريق الدعم بنقرة واحدة بمجرد أن يصبح المقاس الحالي ضيقاً. نقوم بإرسال المقاس الجديد مع مندوب التوصيل واستلام القطعة السابقة في الوقت نفسه حسب مزايا باقتك.",
  },
  {
    id: "pause_subscription",
    icon: "pause",
    question:
      "هل يمكنني إيقاف أو تجميد الاشتراك مؤقتاً أثناء العطلات أو السفر؟",
    answer:
      "نعم بكل مرونة، يمكنك تجميد اشتراكك مؤقتاً أو استئنافه في أي وقت أثناء السفر أو العطلات دون رسوم إضافية مزعجة، لتبقى تجربتك مريحة ومناسبة لجدول عائلتك.",
  },
  {
    id: "hygiene_and_sterilization",
    icon: "hygiene",
    question: "كيف تضمنون النظافة والتعقيم الفائق لملابس الأطفال؟",
    answer:
      "تمر كل قطعة ببروتوكول فحص وتعقيم من 7 مراحل باستخدام منظفات لطيفة ومضادة للحساسية وتعقيم بالبخار بدرجات حرارة مناسبة لنوع القماش، ثم تُغلّف بعناية صحية قبل وصولها إلى باب منزلك.",
  },
];

function FaqQuestionIcon({ type }) {
  switch (type) {
    case "smile":
      return (
        <LuSmile
          className="h-4 w-4 shrink-0 text-[#1E8349]"
          aria-hidden="true"
        />
      );
    case "swap":
      return (
        <LuRefreshCw
          className="h-4 w-4 shrink-0 text-[#1E8349]"
          aria-hidden="true"
        />
      );
    case "hygiene":
    default:
      return (
        <LuSprayCan
          className="h-4 w-4 shrink-0 text-[#1E8349]"
          aria-hidden="true"
        />
      );
  }
}

function FAQ({
  items = DEFAULT_FAQ_ITEMS,
  eyebrow = "إجابات شفافة ومريحة",
  title = "الأسئلة الشائعة حول الاشتراكات",
  defaultOpenId = "stains_and_wear",
  className = "",
}) {
  const [openId, setOpenId] = useState(defaultOpenId);

  const handleToggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      dir="ltr"
      aria-label={title}
      className={`bg-[#f6f9f7] py-12 text-right sm:py-16 ${className}`}
    >
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-8">
        {/* Eyebrow Pill */}
        {eyebrow && (
          <div className="mb-2 flex justify-center">
            <span className="text-xs font-extrabold text-[#1E8349]">
              {eyebrow}
            </span>
          </div>
        )}

        {/* Heading */}
        <SectionHeading
          title={title}
          align="center"
          className="mx-auto mb-8 max-w-2xl"
        />

        {/* Accordion Items */}
        <div className="space-y-3.5">
          {items.map((item) => {
            const isOpen = openId === item.id;
            const panelId = `faq-panel-${item.id}`;

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-[20px] border border-border/80 bg-white shadow-2xs transition-colors"
              >
                <button
                  type="button"
                  onClick={() => handleToggle(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-right transition-colors hover:bg-[#fafdfb] sm:px-6"
                >
                  {/* Left in RTL: Chevron Indicator */}
                  <LuChevronDown
                    className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    aria-hidden="true"
                  />

                  {/* Right in RTL: Question + Icon */}
                  <div className="flex flex-1 items-center justify-end gap-2.5">
                    <span className="text-xs font-extrabold text-text sm:text-sm">
                      {item.question}
                    </span>
                    <FaqQuestionIcon type={item.icon} />
                  </div>
                </button>

                {isOpen && (
                  <div
                    id={panelId}
                    className="border-t border-border/50 px-5 pt-3 pb-5 text-right sm:px-6"
                  >
                    <p className="text-xs leading-loose font-medium text-muted sm:text-[13px]">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
