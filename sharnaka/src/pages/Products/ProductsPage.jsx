import React, { useMemo, useState } from "react";
import StoreHero from "./components/StoreHero";
import OffersSection from "./components/OffersSection";
import ProductFilterSidebar from "./components/ProductFiltersSidebar";
import ProductsGridSection from "./components/ProductsGridSection";
import { useCartStore } from "../../Store/cart-store";
import { getUser } from "../../utils/token-storage";
import { useNavigate, useLocation } from "react-router-dom";
import { useClothingItems } from "../../hooks/use-products";

const INITIAL_FILTERS = {
  search: "",
  category: "all",
  ages: [],
  conditions: [],
  brands: [],
  maxPrice: 150000,
  color: null,
  sortBy: "newest",
  page: 1,
  pageSize: 6,
};

// // Temporary mock products for UI testing until backend .json / API is connected
// const MOCK_PRODUCTS = [
//   {
//     id: 1,
//     title: "سالوبيت جينز مريح مع تيشيرت قطني",
//     brand: "Next",
//     material: "قطن عضوي",
//     ageGroup: "2-4 سنوات",
//     ageId: "2-4y",
//     category: "boys",
//     condition: "LIKE_NEW",
//     conditionBadge: "بحالة ممتازة كالجديد",
//     secondaryBadge: "وفر 64%",
//     color: "forest",
//     price: 94000,
//     oldPrice: 270000,
//     currency: "ل.س",
//     isFavorite: false,
//     isRental: false,
//     image: "https://placehold.co/400x340/eef6f8/2f5d46?text=Denim+Overall",
//   },
//   {
//     id: 2,
//     title: "كارديغان صوف قطني ناعم مخطط",
//     brand: "Liewood",
//     material: "صوف قطني",
//     ageGroup: "1-2 سنة",
//     ageId: "1-2y",
//     category: "newborn",
//     condition: "LIKE_NEW",
//     conditionBadge: "بحالة ممتازة كالجديد",
//     secondaryBadge: "وفر 61%",
//     color: "terracotta",
//     price: 85000,
//     oldPrice: 220000,
//     currency: "ل.س",
//     isFavorite: false,
//     isRental: false,
//     image: "https://placehold.co/400x340/fff3f5/a3482d?text=Knit+Cardigan",
//   },
//   {
//     id: 3,
//     title: "رومبر كتان عضوي بأزرار خشبية",
//     brand: "Zara Kids",
//     material: "كتان عضوي",
//     ageGroup: "6-12 شهر",
//     ageId: "6-12m",
//     category: "newborn",
//     condition: "LIKE_NEW",
//     conditionBadge: "بحالة ممتازة كالجديد",
//     secondaryBadge: "وفر 70%",
//     color: "mint",
//     price: 65000,
//     oldPrice: 220000,
//     currency: "ل.س",
//     isFavorite: false,
//     isRental: false,
//     image: "https://placehold.co/400x340/e9f5ee/245c43?text=Linen+Romper",
//   },
//   {
//     id: 4,
//     title: "جاكيت مبطن دافئ بغطاء رأس",
//     brand: "Next",
//     material: "مقاوم للمطر",
//     ageGroup: "1-2 سنة",
//     ageId: "1-2y",
//     category: "boys",
//     condition: "GOOD",
//     conditionBadge: "ممتاز",
//     secondaryBadge: "وفر 66%",
//     color: "forest",
//     price: 115000,
//     oldPrice: 340000,
//     currency: "ل.س",
//     isFavorite: false,
//     isRental: false,
//     image: "https://placehold.co/400x340/e9f5ee/2f5d46?text=Quilted+Jacket",
//   },
//   {
//     id: 5,
//     title: "حذاء جلدي طري للخطوات الأولى",
//     brand: "Zara Kids",
//     material: "جلد طبيعي",
//     ageGroup: "6-12 شهر",
//     ageId: "6-12m",
//     category: "accessories",
//     condition: "GOOD",
//     conditionBadge: "ممتاز",
//     secondaryBadge: "وفر 64%",
//     color: "coral",
//     price: 75000,
//     oldPrice: 210000,
//     currency: "ل.س",
//     isFavorite: false,
//     isRental: false,
//     image: "https://placehold.co/400x340/fffbeb/8b5e14?text=Leather+Shoes",
//   },
//   {
//     id: 6,
//     title: "فستان موسلين مطرز بالزهور",
//     brand: "H&M",
//     material: "موسلين قطني",
//     ageGroup: "6-12 شهر",
//     ageId: "6-12m",
//     category: "girls",
//     condition: "LIKE_NEW",
//     conditionBadge: "بحالة ممتازة كالجديد",
//     secondaryBadge: "وفر 63%",
//     color: "blush",
//     price: 55000,
//     oldPrice: 150000,
//     currency: "ل.س",
//     isFavorite: false,
//     isRental: false,
//     image: "https://placehold.co/400x340/fff3f5/a84b38?text=Muslin+Dress",
//   },
//   {
//     id: 7,
//     title: "طقم أطفال قطني ناعم للمنزل",
//     brand: "H&M",
//     material: "قطن 100%",
//     ageGroup: "0-3 أشهر",
//     ageId: "0-3m",
//     category: "newborn",
//     condition: "LIKE_NEW",
//     conditionBadge: "بحالة ممتازة كالجديد",
//     secondaryBadge: "وفر 55%",
//     color: "mint",
//     price: 48000,
//     oldPrice: 105000,
//     currency: "ل.س",
//     isFavorite: false,
//     isRental: false,
//     image: "https://placehold.co/400x340/eef6f8/245c43?text=Cotton+Set",
//   },
//   {
//     id: 8,
//     title: "تنورة تول للسهرات والمناسبات",
//     brand: "Next",
//     material: "تول ناعم",
//     ageGroup: "4-6 سنوات",
//     ageId: "4-6y",
//     category: "girls",
//     condition: "GOOD",
//     conditionBadge: "ممتاز",
//     secondaryBadge: "وفر 50%",
//     color: "blush",
//     price: 90000,
//     oldPrice: 180000,
//     currency: "ل.س",
//     isFavorite: false,
//     isRental: false,
//     image: "https://placehold.co/400x340/fff3f5/a3482d?text=Tulle+Skirt",
//   },
// ];


const IMAGE_BASE_URL = "https://sharnaqa-production.up.railway.app";

const mapBackendProduct = (item) => {
  const imageUrl = item.images?.[0]?.imageUrl;

  return {
    id: item.id,
    title: item.name || "منتج بدون اسم",
    brand: "",
    material: "",
    ageGroup: item.size || "غير محدد",
    ageId: "",
    category: item.category || "",
    condition: item.condition,

    conditionBadge:
      item.condition === "LIKE_NEW"
        ? "بحالة ممتازة كالجديد"
        : item.condition === "GOOD"
          ? "بحالة جيدة"
          : item.condition,

    secondaryBadge: "",
    color: null,

    price: Number(item.salePrice) || 0,
    oldPrice: null,
    currency: "ل.س",

    rentPrice: Number(item.rentPrice) || 0,
    isRental: false,
    isFavorite: false,

    status: item.status,

    image: imageUrl
      ? imageUrl.startsWith("http")
        ? imageUrl
        : `${IMAGE_BASE_URL}${imageUrl}`
      : "https://placehold.co/400x340?text=No+Image",
  };
};

function ProductsPage() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [favorites, setFavorites] = useState({});

  const navigate = useNavigate();
  const location = useLocation();

  const addToCart = useCartStore((state) => state.addToCart);

  // Get clothing items from backend
  const {
    data: productsResponse,
    isLoading,
    isError,
    error,
  } = useClothingItems({
    page: 1,
    limit: 100,
  });

  // Extract products from API response
  const products = productsResponse?.data || [];

  // Map backend products to frontend product structure
  const mappedProducts = useMemo(() => {
    return products.map(mapBackendProduct);
  }, [products]);

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  const handleToggleFavorite = (productId, nextLiked) => {
    setFavorites((prev) => ({
      ...prev,
      [productId]: nextLiked,
    }));
  };

  const handleAddToCart = (product) => {
    if (!getUser()) {
      navigate("/login", {
        state: { from: location.pathname },
      });
      return;
    }

    addToCart(product);
  };

  // Filter, sort, and paginate products
  const { paginatedProducts, filteredTotal, totalPages } = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    const filtered = mappedProducts.filter((item) => {
      if (
        filters.category !== "all" &&
        item.category !== filters.category
      ) {
        return false;
      }

      if (query) {
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesBrand = item.brand.toLowerCase().includes(query);
        const matchesMaterial = item.material.toLowerCase().includes(query);

        if (!matchesTitle && !matchesBrand && !matchesMaterial) {
          return false;
        }
      }

      if (
        filters.ages.length > 0 &&
        !filters.ages.includes(item.ageId)
      ) {
        return false;
      }

      if (
        filters.conditions.length > 0 &&
        !filters.conditions.includes(item.condition)
      ) {
        return false;
      }

      if (
        filters.brands.length > 0 &&
        !filters.brands.includes(item.brand)
      ) {
        return false;
      }

      if (
        typeof filters.maxPrice === "number" &&
        item.price > filters.maxPrice
      ) {
        return false;
      }

      if (filters.color && item.color !== filters.color) {
        return false;
      }

      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (filters.sortBy === "price-asc") {
        return a.price - b.price;
      }

      if (filters.sortBy === "price-desc") {
        return b.price - a.price;
      }

      return b.id - a.id; // newest default
    });

    const calculatedTotalPages = Math.max(
      1,
      Math.ceil(sorted.length / filters.pageSize)
    );

    const safePage = Math.min(filters.page, calculatedTotalPages);
    const startIndex = (safePage - 1) * filters.pageSize;

    const sliced = sorted
      .slice(startIndex, startIndex + filters.pageSize)
      .map((item) => ({
        ...item,
        isFavorite: favorites[item.id] ?? item.isFavorite,
        price: item.price.toLocaleString("en-US"),
        oldPrice: item.oldPrice
          ? item.oldPrice.toLocaleString("en-US")
          : null,
      }));

    return {
      paginatedProducts: sliced,
      filteredTotal: sorted.length,
      totalPages: calculatedTotalPages,
    };
  }, [mappedProducts, filters, favorites]);

  // Loading state
  if (isLoading) {
    return (
      <div
        dir="rtl"
        className="min-h-screen flex items-center justify-center bg-bg2"
      >
        جاري تحميل المنتجات...
      </div>
    );
  }

  // Error state
  if (isError) {
    return (
      <div
        dir="rtl"
        className="min-h-screen flex items-center justify-center bg-bg2"
      >
        حدث خطأ أثناء تحميل المنتجات: {error?.message}
      </div>
    );
  }

  return (
    <div dir="rtl" className="min-h-screen bg-bg2">
      <StoreHero
        searchValue={filters.search}
        onSearchChange={(value) =>
          setFilters((prev) => ({
            ...prev,
            search: value,
            page: 1,
          }))
        }
        onSearchSubmit={(value) =>
          setFilters((prev) => ({
            ...prev,
            search: value,
            page: 1,
          }))
        }
        activeCategory={filters.category}
        onSelectCategory={(categoryId) =>
          setFilters((prev) => ({
            ...prev,
            category: categoryId,
            page: 1,
          }))
        }
      />

      {/* <OffersSection /> */}

      <div className="mx-auto max-w-[1216px] px-4 py-8 sm:px-6 lg:px-8 bg-bg2">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">

          {/* Right Column in RTL: Filter Sidebar */}
          <div className="lg:col-span-3">
            <ProductFilterSidebar
              filters={filters}
              onChangeFilters={setFilters}
              onReset={handleResetFilters}
            />
          </div>

          {/* Left Column in RTL: Toolbar + Grid + Pagination */}
          <div className="lg:col-span-9">
            <ProductsGridSection
              products={paginatedProducts}
              totalCount={filteredTotal}
              sortBy={filters.sortBy}
              onSortChange={(nextSort) =>
                setFilters((prev) => ({
                  ...prev,
                  sortBy: nextSort,
                  page: 1,
                }))
              }
              currentPage={filters.page}
              totalPages={totalPages}
              onPageChange={(nextPage) =>
                setFilters((prev) => ({
                  ...prev,
                  page: nextPage,
                }))
              }
              onToggleFavorite={handleToggleFavorite}
              onAddToCart={handleAddToCart}
              onResetFilters={handleResetFilters}
            />
          </div>

        </div>
      </div>
    </div>
  );
}

export default ProductsPage;

