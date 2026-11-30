import React, { useState } from "react";
import StoreHero from "./components/StoreHero";
import OffersSection from "./components/OffersSection";

function ProductsPage() {
  const [activeCategory, setActiveCategory] = useState ("all");
  return (
    <div>
      <StoreHero
        activeCategory={activeCategory}
        onSelectCategory={(categoryId) => {
          setActiveCategory(categoryId);
          // optional: also reset page to 1 here
        }}
      />
      <OffersSection/>
    </div>
  );
}

export default ProductsPage;
