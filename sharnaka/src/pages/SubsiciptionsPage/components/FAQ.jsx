import { useState } from "react";
import { Link } from "react-router-dom";
import { LuChevronDown, LuMessageCircle, LuRefreshCw, LuSmile, LuSprayCan, LuPause, LuArrowLeft } from "react-icons/lu";

const FAQ_ITEMS = [
  {
    id: "stains",
    Icon: LuSmile,
    question: "ماذا لو اتسخت إحدى القطع ببقع صعبة أو تمزقت أثناء لعب طفلي؟",
    answer:
      'لا داعي للقلق إطلاقاً! نحن ندرك طبيعة الأطفال وفوضاهم الجميلة أثناء الأكل والاستكشاف. جميع باقات "شرنقة" تتضمن تأمين الاستخدام الطبيعي بنسبة 100%. لن تدفعي أي غرامة مقابل بقع الطعام أو ألوان الرسم أو تآكل الركبتين العادي، وفريقنا يتولى إزالة البقع وإصلاح القطع باحترافية.',
  },
  {
    id: "size",
    Icon: LuRefreshCw,
    question: "كيف يتم تبديل المقاس عندما يمر طفلي بطفرة نمو مفاجئة؟",
    answer:
      "اطلبي تبديل المقاس من صفحة حسابك بنقرة واحدة بمجرد أن يصبح المقاس الحالي ضيقاً. نرسل المقاس الجديد مع المندوب ونستلم القطع السابقة في الوقت نفسه دون رسوم توصيل.",
  },
  {
    id: "pause",
    Icon: LuPause,
    question: "هل يمكنني إيقاف أو تجميد الاشتراك مؤقتاً أثناء العطلات أو السفر؟",
    answer:
      "نعم، يمكنك إيقاف اشتراكك مؤقتاً واستئنافه في أي وقت من حسابك. تُمدد مدة الاشتراك ومواعيد الدفعات تلقائياً بعدد أيام التوقف، دون أي رسوم إضافية.",
  },
  {
    id: "hygiene",
    Icon: LuSprayCan,
    question: "كيف تضمنون النظافة والتعقيم الفائق لملابس الأطفال؟",
    answer:
      "تمر كل قطعة ببروتوكول فحص وتعقيم من 7 مراحل باستخدام منظفات لطيفة مضادة للحساسية وتعقيم بالبخار بدرجات حرارة مناسبة لنوع القماش، ثم تُغلّف بعناية صحية قبل وصولها إلى باب منزلك.",
  },
];

function FAQ() {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  return (
    <section aria-labelledby="faq-title" className="bg-bg2 pb-16">
      <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-8">
        <p className="mb-2 text-center text-xs font-bold text-olive">إجابات شفافة ومريحة</p>
        <h2 id="faq-title" className="font-title mb-8 text-center text-2xl font-bold text-olive sm:text-3xl">
          الأسئلة الشائعة حول الاشتراكات
        </h2>

        <div className="space-y-3">
          {FAQ_ITEMS.map(({ id, Icon, question, answer }) => {
            const isOpen = openId === id;
            return (
              <div key={id} className="overflow-hidden rounded-[20px] border border-sand-line bg-sand-deep/60">
                <h3>
                  <button
                    type="button"
                    onClick={() => setOpenId(isOpen ? null : id)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${id}`}
                    className="flex w-full cursor-pointer items-center gap-3 px-5 py-4 text-right"
                  >
                    <Icon className="h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
                    <span className="flex-1 text-sm font-bold text-ink">{question}</span>
                    <LuChevronDown
                      className={`h-4 w-4 shrink-0 text-olive transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                </h3>
                {isOpen && (
                  <div id={`faq-${id}`} className="border-t border-sand-line px-5 pt-3 pb-5">
                    <p className="text-sm leading-loose text-stone">{answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[28px] bg-olive p-8 text-white sm:p-10">
          <span className="mb-3 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold">استشارة مجانية وسريعة</span>
          <h2 className="font-title mb-3 max-w-xl text-2xl font-bold sm:text-3xl">
            هل ما زلتِ غير متأكدة من الباقة أو المقاس الأنسب لطفلك؟
          </h2>
          <p className="mb-6 max-w-xl text-sm leading-relaxed text-white/80">
            أنشئي ملف طفلك بقياساته وسنقترح لكِ المقاس المناسب تلقائياً، أو تواصلي مع خبيرة المقاسات لدينا.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/addchild"
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-cream px-5 text-sm font-bold text-olive hover:bg-white"
            >
              أنشئي ملف طفلك
              <LuArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/30 px-5 text-sm font-bold text-white hover:bg-white/10"
            >
              <LuMessageCircle className="h-4 w-4" aria-hidden="true" />
              كيف نعمل؟
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default FAQ;
