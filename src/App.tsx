import { Header } from './components/Header'
import { Hero } from './components/Hero'
import { CarExperience } from './components/CarExperience'
import { Brands } from './components/Brands'
import { Inventory } from './components/Inventory'
import { Services } from './components/Services'
import { PromiseBand } from './components/PromiseBand'
import { Testimonials } from './components/Testimonials'
import { Contact } from './components/Contact'
import { Footer } from './components/Footer'
import { WhatsAppFab } from './components/WhatsAppFab'
import { useSmoothScroll } from './hooks/useSmoothScroll'

export default function App() {
  useSmoothScroll()

  return (
    <>
      <div className="site-noise" aria-hidden="true" />
      <Header />
      <main>
        <Hero />
        <CarExperience />
        <Brands />
        <Inventory />
        <Services />
        <PromiseBand />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  )
}
