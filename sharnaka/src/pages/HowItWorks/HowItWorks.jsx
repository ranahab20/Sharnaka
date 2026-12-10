import HowSection from "../Home/components/HowSection";
import Safety from "../Home/components/Safety";

// "كيف نعمل": reuses the home page sections that explain the service.
function HowItWorks() {
  return (
    <>
      <HowSection />
      <Safety />
    </>
  );
}

export default HowItWorks;
