import Button from './Button.jsx'
import Icon from './Icon.jsx'
import { useState } from 'react'

const links = [['About', '#about'], ['Methodology', '#methodology'], ['Reviews', '#reviews'], ['Contact Us', '#contact']]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  return <header className="site-header">
    <a className="brand" href="#top" onClick={closeMenu}><span className="brand-mark"><img src="/nutrition_logo.jpeg" alt="" /></span><span>HOLISTIC HEALTHNOOK</span></a>
    <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
      {links.map(([label, href]) => <a key={href} href={href} onClick={closeMenu}>{label}</a>)}
      <a className="mobile-sign-in" href="/automation" onClick={closeMenu}>Sign in</a>
    </nav>
    <div className="header-actions"><a className="sign-in" href="/automation">Sign in</a><Button href="#contact">Book a consultation <Icon>arrow_forward</Icon></Button><button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><Icon>{menuOpen ? 'close' : 'menu'}</Icon></button></div>
  </header>
}
