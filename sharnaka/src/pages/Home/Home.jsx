import Hero from "./components/Hero";
import Stats from "./components/Stats";
import ServicesSection from "./components/ServicesSection";
import ProductsSection from "./components/ProductsSection";
import SubscriptionSection from "./components/SupsecriptionSection";
import How from "./components/HowSection";
import Safety from "./components/Safety";
import Community from "./components/Community";

// Home page, in the Figma order. Featured items and plans come from the API.
function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <ServicesSection />
      <ProductsSection />
      <How />
      <SubscriptionSection />
      <Safety />
      <Community />
    </>
  );
}

export default Home;
