import Hero from "./components/Hero";
import Stats from "./components/Stats";
import ServicesSection from "./components/ServicesSection";
import SubscriptionSection from "./components/SupsecriptionSection";
import ProductsSection from "./components/ProductsSection";
import How from "./components/HowSection";
import Safety from "./components/Safety";
import Community from "./components/Community";
import RevealSection from "../../components/ReavealSection";

function Home() {
  return (
    <>
      <Hero />
      <RevealSection>
        <Stats />
      </RevealSection>

      <RevealSection>
        <ServicesSection />
      </RevealSection>

      {/* <SubscriptionSection/> */}
      <RevealSection>
        <ProductsSection />
      </RevealSection>

      <RevealSection>
        <How />
      </RevealSection>

      <RevealSection>
        <Safety />
      </RevealSection>

      <RevealSection>
        <Community />
      </RevealSection>
    </>
  );
}

export default Home;
