import Hero from './components/Hero'
import Stats from './components/Stats'
import ServicesSection from './components/ServicesSection'
import SubscriptionSection from './components/SupsecriptionSection'
import ProductsSection from './components/ProductsSection'
import How from './components/HowSection'
import Safety from './components/Safety'
import Community from './components/Community'


function Home() {
  return (
    <>
    <Hero/>
    <Stats/>
    <ServicesSection/>
    {/* <SubscriptionSection/> */}
    <ProductsSection/>
    <How/>
    <Safety/>
    <Community/>
    </>
  )
}

export default Home
