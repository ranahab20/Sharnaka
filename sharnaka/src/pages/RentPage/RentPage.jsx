import React, { useState } from "react";
import {
  LuCalendarDays,
  LuHeart,
  LuShirt,
  LuSparkles,
  LuShieldCheck,
  LuRefreshCw,
  LuShoppingBag,
  LuCheck,
} from "react-icons/lu";
import { useNavigate } from "react-router-dom";

import girlboy from "../../assets/girlboy.png";
import rent from "../../assets/rent.png";
import rent1 from "../../assets/rent1.png";
import rent2 from "../../assets/rent2.png";
import rent3 from "../../assets/rent3.png";
import rent4 from "../../assets/rent4.png";
import rent5 from "../../assets/rent5.png";

const PRODUCTS = [
  {
    id: 1,
    name: "فستان أخضر أنيق للبنات",
    category: "فساتين",
    price: 60000,
    oldPrice: 75000,
    size: "2-4 سنوات",
    image: rent,
    color: "#354b35",
  },
  {
    id: 2,
    name: "بدلة أطفال كلاسيكية للمناسبات",
    category: "بدلات",
    price: 55000,
    oldPrice: 65000,
    size: "3-5 سنوات",
    image: rent1,
    color: "#c5a77e",
  },
  {
    id: 3,
    name: "فستان مناسبات مزين بالورود",
    category: "فساتين",
    price: 45000,
    oldPrice: 60000,
    size: "2-4 سنوات",
    image: rent2,
    color: "#63806a",
  },
  {
    id: 4,
    name: "حذاء مناسبات أنيق للأطفال",
    category: "أحذية",
    price: 25000,
    oldPrice: 30000,
    size: "مقاسات متعددة",
    image: rent3,
    color: "#e7d6b9",
  },
  {
    id: 5,
    name: "فستان وردي ناعم للبنات",
    category: "فساتين",
    price: 42000,
    oldPrice: 50000,
    size: "2-5 سنوات",
    image: rent4,
    color: "#dca9ad",
  },
  {
    id: 6,
    name: "طقم مناسبات مميز للأولاد",
    category: "أطقم",
    price: 38000,
    oldPrice: 45000,
    size: "3-5 سنوات",
    image: rent5,
    color: "#bd7952",
  },
];

const CATEGORIES = ["الكل", "فساتين", "بدلات", "أطقم", "أحذية"];

const COLORS = [
  "#354b35",
  "#c5a77e",
  "#dca9ad",
  "#e9e0ca",
  "#111111",
  "#ffffff",
];

const HOW_IT_WORKS = [
  {
    icon: <LuCalendarDays />,
    title: "اختاري القطعة المناسبة",
    description: "تصفحي تشكيلتنا واختاري الملابس التي تناسب طفلك ومناسبتك.",
  },
  {
    icon: <LuShirt />,
    title: "استلميها واستمتعي",
    description: "تصلك الملابس نظيفة وجاهزة لتجعل مناسبتك أكثر جمالاً.",
  },
  {
    icon: <LuRefreshCw />,
    title: "أعيديها بكل سهولة",
    description: "بعد انتهاء فترة الإيجار، أعيدي القطع لنجهزها لطفل آخر.",
  },
];

function RentPage() {
  const [activeCategory, setActiveCategory] = useState("الكل");
  const [selectedColor, setSelectedColor] = useState(null);
  const [favorites, setFavorites] = useState([]);

  const navigate = useNavigate();

  const filteredProducts = PRODUCTS.filter((product) => {
    return activeCategory === "الكل" || product.category === activeCategory;
  });

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-bg2 text-text pb-16 transition-colors duration-300"
    >
      {/* HERO SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
          {/* Hero Text */}
          <div className="flex flex-col justify-center py-6 md:pr-8">
            <span className="text-xs tracking-widest text-text/60 mb-4">
              SHARNAQA • RENT COLLECTION
            </span>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] leading-[1.5] font-bold text-text">
              تأجير ملابس المناسبات والأعياد
            </h1>

            <p className="text-sm sm:text-base leading-8 text-text/70 mt-4 max-w-lg">
              لأن طفلك يستحق الإطلالة الأجمل في كل مناسبة. اختاري من تشكيلتنا
              المميزة من الملابس الأنيقة واستمتعي بتجربة تأجير سهلة واقتصادية.
            </p>

            <div className="flex flex-wrap gap-2 mt-6">
              {["جودة عالية", "أسعار مناسبة", "نظافة وتعقيم"].map((item) => (
                <span
                  key={item}
                  className="bg-surface text-text/80 text-xs rounded-full px-4 py-2"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Hero Image */}
          <div className="relative h-[260px] sm:h-[340px] overflow-hidden rounded-xl">
            <img
              src={girlboy}
              alt="أطفال بملابس المناسبات"
              className="w-full h-full object-cover"
            />

            <div className="absolute bottom-4 right-4 bg-bg2/95 rounded-lg px-5 py-3 shadow-sm">
              <p className="text-sm font-semibold text-text">
                أناقة طفلك تبدأ من هنا
              </p>
            </div>
          </div>
        </div>

        {/* Benefits Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-10 border-y border-border py-5">
          <div className="flex items-center justify-center gap-3">
            <LuShieldCheck className="text-primary text-xl" />
            <span className="text-xs">ملابس نظيفة ومعقمة</span>
          </div>

          <div className="flex items-center justify-center gap-3">
            <LuRefreshCw className="text-primary text-xl" />
            <span className="text-xs">تجربة تأجير سهلة</span>
          </div>

          <div className="flex items-center justify-center gap-3">
            <LuHeart className="text-primary text-xl" />
            <span className="text-xs">أناقة بأسعار مناسبة</span>
          </div>
        </div>
      </section>

      {/* PRODUCTS SECTION */}
      <section
        id="rent-products"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12"
      >
        {/* Section Heading */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <p className="text-xs text-text/60 mb-2">OUR RENTAL COLLECTION</p>

            <h2 className="text-2xl font-bold text-text">
              اختاري إطلالة طفلك القادمة
            </h2>

            <p className="text-sm text-text/65 mt-2">
              قطع مختارة بعناية لتناسب أجمل لحظاتكم.
            </p>
          </div>

          <span className="text-xs text-text/65">
            {filteredProducts.length} قطع متوفرة
          </span>
        </div>

        {/* Filter + Products */}
        <div className="grid grid-cols-1 lg:grid-cols-[230px_1fr] gap-6">
          {/* Filter Sidebar */}
          <aside className="bg-surface rounded-xl p-5 h-fit lg:sticky lg:top-5">
            <div className="flex items-center gap-2 mb-5">
              <LuSparkles className="text-primary" />
              <h3 className="font-bold text-sm text-text">تصفية المنتجات</h3>
            </div>

            {/* Categories */}
            <div>
              <h4 className="text-sm font-semibold mb-3 text-text">
                التصنيفات
              </h4>

              <div className="flex flex-wrap lg:flex-col gap-2">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`text-xs text-right px-3 py-2 rounded-lg transition ${
                      activeCategory === category
                        ? "bg-primary text-white dark:text-[#17241B]"
                        : "bg-bg2 text-text/75 hover:bg-mint-frame"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border my-5" />

            {/* Colors */}
            <div>
              <h4 className="text-sm font-semibold mb-3 text-text">الألوان</h4>

              <div className="flex flex-wrap gap-2">
                {COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() =>
                      setSelectedColor(selectedColor === color ? null : color)
                    }
                    className={`w-6 h-6 rounded-full border border-border flex items-center justify-center ${
                      selectedColor === color
                        ? "ring-2 ring-primary ring-offset-2 ring-offset-surface"
                        : ""
                    }`}
                    style={{ backgroundColor: color }}
                    aria-label={`اختيار اللون ${color}`}
                  >
                    {selectedColor === color && (
                      <LuCheck
                        className={
                          color === "#ffffff" || color === "#e9e0ca"
                            ? "text-black"
                            : "text-white"
                        }
                        size={13}
                      />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-border my-5" />

            {/* Help Box */}
            <div className="bg-mint-frame rounded-lg p-4">
              <h4 className="text-xs font-bold mb-2 text-text">
                هل تحتاجين مساعدة؟
              </h4>

              <p className="text-[11px] leading-6 text-text/70">
                نحن هنا لمساعدتك في اختيار المقاس والإطلالة المناسبة لطفلك.
              </p>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="bg-card border border-border rounded-xl overflow-hidden group hover:shadow-md transition"
              >
                {/* Product Image */}
                <div className="relative aspect-[4/5] overflow-hidden bg-surface">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />

                  {/* Favorite Button */}
                  <button
                    onClick={() => toggleFavorite(product.id)}
                    className="absolute top-3 left-3 bg-bg2/90 rounded-full p-2"
                    aria-label="إضافة إلى المفضلة"
                  >
                    <LuHeart
                      size={16}
                      className={
                        favorites.includes(product.id)
                          ? "fill-red-500 text-red-500"
                          : "text-text"
                      }
                    />
                  </button>

                  {/* Rental Badge */}
                  <span className="absolute top-3 right-3 bg-bg2/90 text-text text-[10px] px-3 py-1 rounded-full">
                    للإيجار
                  </span>
                </div>

                {/* Product Details */}
                <div className="p-3 sm:p-4">
                  <p className="text-[10px] text-text/60 mb-2">
                    {product.category}
                  </p>

                  <h3 className="text-xs sm:text-sm font-bold leading-6 min-h-[48px] text-text">
                    {product.name}
                  </h3>

                  <div className="flex items-center justify-between gap-1 mt-2">
                    <div>
                      <p className="text-sm font-bold text-text">
                        {product.price.toLocaleString("en-US")} ل.س
                      </p>

                      <p className="text-[10px] text-text/50 line-through mt-1">
                        {product.oldPrice.toLocaleString("en-US")} ل.س
                      </p>
                    </div>

                    <span className="text-[10px] text-text/65">
                      {product.size}
                    </span>
                  </div>

                  {/* Rent Button */}
                  <button
                    onClick={() => navigate(`/rent/product/${product.id}`)}
                    className="w-full mt-4 py-2.5 rounded-lg text-xs bg-primary hover:bg-primary-deep text-white dark:text-[#17241B] transition"
                  >
                    استأجري الآن
                  </button>
                </div>
              </article>
            ))}

            {filteredProducts.length === 0 && (
              <div className="col-span-full text-center py-16 text-sm text-text/65">
                لا توجد منتجات في هذا التصنيف.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="text-center mb-8">
          <p className="text-xs text-text/60 mb-2">SIMPLE & EASY</p>

          <h2 className="text-2xl font-bold text-text">
            كيف تعمل خدمة التأجير؟
          </h2>

          <p className="text-sm text-text/65 mt-3">
            ثلاث خطوات بسيطة لتجربة مميزة.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {HOW_IT_WORKS.map((step, index) => (
            <div
              key={index}
              className="bg-card border border-border rounded-xl p-6 text-center"
            >
              <div className="w-12 h-12 mx-auto rounded-full bg-mint-frame flex items-center justify-center text-primary text-xl mb-4">
                {step.icon}
              </div>

              <h3 className="text-sm font-bold mb-3 text-text">{step.title}</h3>

              <p className="text-xs text-text/70 leading-7">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="bg-primary text-white dark:text-[#17241B] rounded-xl px-6 py-9 text-center">
          <LuShoppingBag className="mx-auto text-3xl mb-3" />

          <h2 className="text-xl font-bold">اجعلي كل مناسبة ذكرى جميلة</h2>

          <p className="text-xs opacity-75 mt-3">
            اكتشفي تشكيلتنا واختاري الإطلالة التي تحبينها.
          </p>

          <a
            href="#rent-products"
            className="inline-block bg-bg2 text-text hover:bg-surface rounded-lg px-7 py-3 mt-5 text-xs font-bold transition"
          >
            تصفحي الملابس
          </a>
        </div>
      </section>
    </main>
  );
}

export default RentPage;
