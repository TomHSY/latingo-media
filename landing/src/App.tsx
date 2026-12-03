import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Problem from './components/Problem'
import Features from './components/Features'
import LocalProof from './components/LocalProof'
import EventsPreview from './components/EventsPreview'
import Screenshots from './components/Screenshots'
import Organizers from './components/Organizers'
import FAQ from './components/FAQ'
import Footer from './components/Footer'
import StickyDownload from './components/StickyDownload'

export default function App() {
  return (
    <>
      <Navbar />
      <Hero />
      <EventsPreview />
      <Problem />
      <Features />
      <LocalProof />
      <Screenshots />
      <Organizers />
      <FAQ />
      <Footer />
      <StickyDownload />
    </>
  )
}
