const footerLinks = [['About', '#about'], ['Methodology', '#methodology'], ['Reviews', '#reviews'], ['Contact Us', '#contact']]

export default function Footer() {
  return <footer className="site-footer"><div className="section-wrap footer-grid"><div className="footer-about"><a className="brand" href="#top"><span className="brand-mark"><img src="/nutrition_logo.jpeg" alt="" /></span><span>HOLISTIC HEALTHNOOK</span></a><p>Where Healing Begins Naturally</p></div><div><h4>Explore</h4>{footerLinks.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</div><div><h4>Visit the clinic</h4><p className="clinic-address"><strong>Holistic Healthnook</strong><br />No. 88, S.V. Patel Road<br />Puducherry – 605001</p><a href="/automation">Sign in</a></div></div><div className="section-wrap footer-bottom"><span>© 2025 Holistic Healthnook</span><div><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div></div></footer>
}
