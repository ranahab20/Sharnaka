import { useParams } from "react-router-dom";
import ProductDetails from "./ProductDetails";
import { useClothingItem } from "../../hooks/use-products";
import { CONDITION_LABELS, SIZE_LABELS } from "../../lib/labels";
import { imageUrl } from "../../lib/format";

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
  const images = product.images?.map((image) => imageUrl(image)) || [];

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
        key={formattedProduct.id}
        product={formattedProduct}
        onAddToCart={(item) => {
          console.log("Product selected:", item);
        }}
      />
    </div>
  );
}

export default ProductDetailsPage;
