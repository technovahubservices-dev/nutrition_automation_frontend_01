import './App.css'
import Header from './components/Header.jsx'
import Hero from './components/Hero.jsx'
import About from './components/About.jsx'
import Methodology from './components/Methodology.jsx'
import ClinicSections from './components/ClinicSections.jsx'
import Testimonial from './components/Testimonial.jsx'
import Assessment from './components/Assessment.jsx'
import Footer from './components/Footer.jsx'
import { useEffect } from 'react'

export default function App() {
  useEffect(() => {
    // A direct hash link can arrive before the landing bundle has rendered its target.
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView()

    const targets = document.querySelectorAll('.hero-copy, .hero-visual, .clinic-hero-copy, .clinic-hero-visual, .heading-row, .about-visual, .about-copy, .method-card, .clinic-list-card, .why-layout, .review-card, .contact-copy, .consultation-form, .footer-grid > div')
    targets.forEach((target) => target.classList.add('reveal'))

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12 })

    targets.forEach((target, index) => {
      target.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 85}ms`)
      observer.observe(target)
    })

    return () => observer.disconnect()
  }, [])

  return <><Header/><main><Hero/><About/><Methodology/><ClinicSections/><Testimonial/><Assessment/></main><Footer/></>
}
