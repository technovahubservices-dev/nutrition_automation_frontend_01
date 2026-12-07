import Button from './Button.jsx'
import Icon from './Icon.jsx'
import { useState } from 'react'

const links = [['Methodology', '#methodology'], ['Meal plans', '#meal-plans'], ['Daily sample', '#daily-sample'], ['Stories', '#stories'], ['Science', '#science']]

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <header className="site-header">
      <a className="brand" href="#top" onClick={() => setMenuOpen(false)}>
        <span className="brand-mark"><img src="/nutrition_logo.jpeg" alt="" /></span><span>Holistic Healthnook</span>
      </a>
      <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
        {links.map(([label, href]) => <a key={href} href={href} onClick={() => setMenuOpen(false)}>{label}</a>)}
        <a className="mobile-sign-in" href="/automation">Sign in</a>
      </nav>
      <div className="header-actions">
        <a className="sign-in" href="/automation">Sign in</a>
        <Button>Book a consultation <Icon>arrow_forward</Icon></Button>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <Icon>{menuOpen ? 'close' : 'menu'}</Icon>
        </button>
      </div>
    </header>
  )
}
