import { useParams } from "react-router-dom";
import ProductDetails from "./ProductDetails";
import { useClothingItem } from "../../hooks/use-products";

const IMAGE_BASE_URL = "https://sharnaqa-production.up.railway.app";

const SIZE_LABELS = {
  SIZE_0_3M: "0–3 أشهر",
  SIZE_3_6M: "3–6 أشهر",
  SIZE_6_9M: "6–9 أشهر",
  SIZE_9_12M: "9–12 شهر",
  SIZE_12_18M: "12–18 شهر",
  SIZE_18_24M: "18–24 شهر",
  SIZE_2_3Y: "2–3 سنوات",
  SIZE_3_4Y: "3–4 سنوات",
  SIZE_4_5Y: "4–5 سنوات",
  SIZE_5_6Y: "5–6 سنوات",
};

const CONDITION_LABELS = {
  NEW: "جديدة",
  LIKE_NEW: "كالجديدة",
  GOOD: "بحالة جيدة",
  FAIR: "بحالة مقبولة",
};

function ProductDetailsPage() {
  const { id } = useParams();

  const { data: product, isLoading, isError, error } = useClothingItem(id);

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        جاري تحميل تفاصيل المنتج...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center text-red-500">
        {error?.response?.data?.message || "حدث خطأ أثناء تحميل المنتج"}
      </div>
    );
  }

  if (!product) return null;

  // Convert backend image objects into image URLs
  const images =
    product.images?.map((image) =>
      image.imageUrl.startsWith("http")
        ? image.imageUrl
        : `${IMAGE_BASE_URL}${image.imageUrl}`,
    ) || [];

  // Prepare product data for ProductDetails.jsx
  const formattedProduct = {
    ...product,
    id: product.id,
    title: product.name,
    description: product.description || "",
    price: Number(product.salePrice),
    rentPrice: Number(product.rentPrice),
    currency: "ل.س",

    sizeLabel: SIZE_LABELS[product.size] || product.size,

    conditionLabel: CONDITION_LABELS[product.condition] || product.condition,

    stockBadge: product.status === "AVAILABLE" ? "متوفر" : "غير متوفر",

    images,
    image: images[0] || "",

    // Do not display example information as real product data
    taxNote: null,
    ecoImpact: null,
    materialTags: [],
    inspectionBadge: null,
    realPhotoBadge: "صورة حقيقية للقطعة",
  };

  return (
    <div className="container mx-auto px-4 py-10">
      <ProductDetails
        product={formattedProduct}
        onAddToCart={(item) => {
          console.log("Product selected:", item);
        }}
      />
    </div>
  );
}

export default ProductDetailsPage;
