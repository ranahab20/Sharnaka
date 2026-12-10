import { LuLeaf, LuPiggyBank, LuShieldCheck, LuTruck } from "react-icons/lu";
import sellImg from "../../../assets/sell.jpg";

const SELL_STEPS = [
  { title: "تفاصيل القطعة", text: "النوع، الماركة، المقاس والحالة" },
  { title: "صور القطعة", text: "أمامية، خلفية، وبطاقة المقاس" },
  { title: "طريقة استلام الرصيد", text: "إيداع في محفظة شرنقة" },
];

function HeroSell() {
  return (
    <section aria-labelledby="sell-title" className="bg-bg2">
      <div className="mx-auto grid max-w-[1216px] grid-cols-1 items-center gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-12">
        <div className="lg:col-span-7">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-sand-line bg-white px-3.5 py-1.5 text-xs font-bold text-olive">
            <LuTruck className="h-3.5 w-3.5" aria-hidden="true" />
            استلام مجاني من باب المنزل
          </span>
          <h1 id="sell-title" className="font-title mb-3 text-3xl font-bold text-olive sm:text-4xl">
            بيعي ملابس طفلك التي لم تعد تناسبه
          </h1>
          <p className="mb-6 max-w-xl text-sm leading-relaxed text-stone">
            حوّلي القطع النظيفة والمرتبة في خزانة طفلك إلى رصيد في محفظتك لتجديد مقاساته أو الاشتراك في الصناديق الشهرية.
          </p>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <li className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sand-line bg-white text-olive">
                <LuShieldCheck className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold text-ink">تقييم عادل وسريع</span>
                <span className="block text-xs text-stone">خلال 24 ساعة من الاستلام</span>
              </span>
            </li>
            <li className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sand-line bg-white text-olive">
                <LuPiggyBank className="h-4 w-4" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-bold text-ink">رصيد مباشر في محفظتك</span>
                <span className="block text-xs text-stone">يُضاف فور قبول القطعة</span>
              </span>
            </li>
          </ul>
        </div>
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-[24px] border-4 border-sand-deep">
            <img src={sellImg} alt="ملابس أطفال مطوية ومرتبة" className="h-64 w-full object-cover sm:h-72" />
            <div className="absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-2xl bg-cream/95 px-4 py-3">
              <LuLeaf className="h-5 w-5 shrink-0 text-olive" aria-hidden="true" />
              <span className="text-xs font-bold text-ink">كل قطعة تعود للدوران توفر الماء وتقلل هدر المنسوجات</span>
            </div>
          </div>
        </div>
      </div>

      <ol className="bg-olive">
        <div className="mx-auto grid max-w-[1216px] grid-cols-1 gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          {SELL_STEPS.map((step, index) => (
            <li key={step.title} className="flex items-center gap-3 text-white">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream font-title text-lg font-bold text-olive">
                {index + 1}
              </span>
              <span>
                <span className="block text-sm font-bold">{step.title}</span>
                <span className="block text-xs text-white/75">{step.text}</span>
              </span>
            </li>
          ))}
        </div>
      </ol>
    </section>
  );
}

export default HeroSell;
