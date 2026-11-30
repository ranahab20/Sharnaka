import OfferCard from "../components/OfferCard";
import cloth2 from "../../../assets/cloth2.png";
import cloth3 from "../../../assets/cloth3.png";
import cloth4 from "../../../assets/cloth4.png";

const DEFAULT_OFFERS = [
  {
    id: "school-back",
    badge: "خصم حتى 35%",
    eyebrow: "تجهيزات مميزة",
    title: "عروض الروضة والعودة للمدرسة",
    description:
      "ملابس قطنية عملية ومستلزمات دراسية معقمة ومفحوصة لأيام مليئة بالنشاط.",
    image: cloth2, // e.g. schoolOfferImg
    imageAlt: "عروض الروضة والعودة للمدرسة",
    metaTag: "38 قطعة متوفرة",
    // Optional link props omitted for now:
    // ctaLabel: "استعراض القطع",
    // ctaHref: "#school-offers",
    cardClass: "border-[#f6e7b8] bg-[#fffbeb]",
    badgeClass: "bg-[#f8d7ce] text-[#a3482d]",
    eyebrowClass: "text-[#9a6b1f]",
    accentTextClass: "text-[#8b5e14]",
  },
  {
    id: "organic-linen",
    badge: "أحدث القطع المعقمة",
    eyebrow: "قطن وكتان نقي",
    title: "أزياء وتنسيقات الكتان العضوي",
    description:
      "رومبرات وفساتين خفيفة تناسب بشرة المواليد والأطفال الحساسة بنعومة فائقة.",
    image: cloth3, // e.g. organicLinenImg
    imageAlt: "أزياء وتنسيقات الكتان العضوي",
    metaTag: "تصاميم صيفية وربيعية",
    // Optional link props omitted for now:
    // ctaLabel: "تسوق المجموعة",
    // ctaHref: "#organic-collection",
    cardClass: "border-[#f7dfe4] bg-[#fff3f5]",
    badgeClass: "bg-[#cdeed9] text-[#23694a]",
    eyebrowClass: "text-[#a84b38]",
    accentTextClass: "text-[#2c6b52]",
  },
  {
    id: "toys-accessories",
    badge: "توفير يصل لـ 40%",
    eyebrow: "آمنة وصديقة للبيئة",
    title: "الألعاب والملحقات المخفضة",
    description:
      "دمى خشبية ومحشوة لطيفة تدعم التطور الحركي للطفل بتعقيم معتمد وموثوق.",
    image: cloth4, // e.g. toysAccessoriesImg
    imageAlt: "الألعاب والملحقات المخفضة",
    metaTag: "قطع أصلية مستدامة",
    // Optional link props omitted for now:
    // ctaLabel: "اكتشف العروض",
    // ctaHref: "#toys-offers",
    cardClass: "border-[#d3eaf8] bg-[#eef8fe]",
    badgeClass: "bg-white/90 text-[#267396]",
    eyebrowClass: "text-[#3d6b58]",
    accentTextClass: "text-[#285946]",
  },
];

function OffersSection({ offers = DEFAULT_OFFERS, className = "" }) {
  return (
    <section className={`bg-bg py-8 sm:py-10 ${className}`}>
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6">
          {offers.map((offer) => (
            <OfferCard key={offer.id} {...offer} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default OffersSection;