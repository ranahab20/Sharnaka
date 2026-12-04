import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import SectionHeading from "../../../components/SectionHeading";
import ProductCard, {
  BrowseStoreButton,
} from "../../../components/ProductCard";
import cloth1 from "../../../assets/cloth1.png";
import cloth2 from "../../../assets/cloth2.png";
import cloth3 from "../../../assets/cloth3.png";
import cloth4 from "../../../assets/cloth4.png";

const AGE_FILTERS = [
  { id: "all", label: "الكل" },
  { id: "newborn", label: "حديثي الولادة (0-12 شهر)" },
  { id: "toddler", label: "خطوات أولى (1-3 سنوات)" },
  { id: "kids", label: "مغامرون صغار (4-8 سنوات)" },
];

// Placeholder UI data — swap or pass `products` prop from React Query + Axios later
const INITIAL_PRODUCTS = [
  {
    id: "prod-1",
    image: cloth1,
    categoryId: "newborn",
    title: "أوفرول كتان بيج ناعم بأزرار خشبية",
    brand: "Zara Baby",
    material: "كتان نقي",
    ageGroup: "12-18 شهر",
    conditionBadge: "بحالة ممتازة كالجديد",
    secondaryBadge: "معقم 100%",
    price: "68,000",
    oldPrice: "180,000",
    currency: "ل.س",
    isRental: false,
  },
  {
    id: "prod-2",
    image: cloth2,
    categoryId: "newborn",
    title: "كنزة تريكو خضراء مريمية دافئة",
    brand: "H&M Conscious",
    material: "صوف عضوي",
    ageGroup: "3-6 أشهر",
    conditionBadge: "جديد بالبطاقة",
    secondaryBadge: "",
    price: "52,000",
    oldPrice: "145,000",
    currency: "ل.س",
    isRental: false,
  },
  {
    id: "prod-3",
    image: cloth3,
    categoryId: "toddler",
    title: "فستان مناسبات دراقي مطرز بالدانتيل",
    brand: "Mayoral",
    material: "دانتيل إسباني",
    ageGroup: "3-4 سنوات",
    conditionBadge: "متاح للإيجار أو الشراء",
    secondaryBadge: "",
    price: "68,000",
    oldPrice: "",
    currency: "ل.س",
    rentalNote: "تأجير يومين",
    isRental: true,
  },
  {
    id: "prod-4",
    image: cloth4,
    categoryId: "kids",
    title: "سترة ربيعية مضادة للرياح مع قبعة",
    brand: "Next UK",
    material: "مقاوم للمطر",
    ageGroup: "5-6 سنوات",
    conditionBadge: "بحالة ممتازة كالجديد",
    secondaryBadge: "",
    price: "75,000",
    oldPrice: "220,000",
    currency: "ل.س",
    isRental: false,
  },
];

function ProductsSection({
  products = INITIAL_PRODUCTS,
  onProductAction,
  onToggleFavorite,
  onBrowseAll,
}) {
  const [activeFilter, setActiveFilter] = useState("all");
  const navigate = useNavigate();

  const filteredProducts = useMemo(() => {
    if (activeFilter === "all") return products;
    return products.filter((item) => item.categoryId === activeFilter);
  }, [products, activeFilter]);

  const handleBrowseAll = () => {
    if (onBrowseAll) {
      onBrowseAll();
    } else {
      navigate("/products");
    }
  };

  const handleProductAction = (product) => {
    if (onProductAction) {
      onProductAction(product);
    } else if (product?.id) {
      navigate(`/products/${product.id}`, { state: { product } });
    }
  };

  return (
    <section className="bg-surface py-16 lg:py-24">
      <div className="mx-auto max-w-[1216px] px-4 sm:px-6 lg:px-8">
        {/* Top Header Row: Heading on Right, Filter Pills on Left in RTL */}
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            titleTag="h2"
            size="md"
            align="right"
            eyebrow="مختارات الخزانة الحالية"
            eyebrowClass="bg-transparent text-primary px-0 py-0 text-xs font-extrabold"
            title="قطع جاهزة للتسليم الفوري"
            className="gap-1.5"
          />

          <div
            role="tablist"
            aria-label="تصنيف الفئات العمرية"
            className="flex flex-wrap items-center gap-2"
          >
            {AGE_FILTERS.map((filter) => {
              const isActive = activeFilter === filter.id;

              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-primary text-white shadow-xs"
                      : "border border-border/80 bg-white text-muted hover:border-primary/50 hover:text-text"
                  }`}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 4-Column Product Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onToggleFavorite={onToggleFavorite}
              onAction={() => handleProductAction(product)}
            />
          ))}
        </div>

        {/* Bottom Centered Store CTA */}
        <BrowseStoreButton onClick={handleBrowseAll} />
      </div>
    </section>
  );
}

export default ProductsSection;
