const footerLinks = [['About', '#about'], ['Methodology', '#methodology'], ['Reviews', '#reviews'], ['Contact Us', '#contact']]

export default function Footer() {
  return <footer className="site-footer"><div className="section-wrap footer-grid"><div className="footer-about"><a className="brand" href="#top"><span className="brand-mark"><img src="/nutrition_logo.jpeg" alt="" /></span><span>Holistic Healthnook</span></a><p>Personalized nutrition guidance, thoughtful health assessments and ongoing support to help you build sustainable healthy habits.</p></div><div><h4>Explore</h4>{footerLinks.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</div><div><h4>For patients</h4><a href="/automation">Sign in</a><a href="#contact">Book a consultation</a></div></div><div className="section-wrap footer-bottom"><span>© 2025 Holistic Healthnook</span><div><a href="#privacy">Privacy</a><a href="#terms">Terms</a></div></div></footer>
}
