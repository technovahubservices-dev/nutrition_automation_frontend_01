const landingFooterLinks = [['About', '#about'], ['Methodology', '#methodology'], ['Contact Us', '#contact']]
const privacyFooterLinks = [['About', '/#about'], ['Methodology', '/#methodology'], ['Contact Us', '/#contact']]

export default function Footer({ onPrivacyPage = false }) {
  const footerLinks = onPrivacyPage ? privacyFooterLinks : landingFooterLinks
  const brandHref = onPrivacyPage ? "/" : "#top"

  return <footer className="site-footer"><div className="section-wrap footer-grid"><div className="footer-about"><a className="brand" href={brandHref}><span className="brand-mark"><img src="/nutrition_logo.jpeg" alt="" /></span><span>HOLISTIC HEALTHNOOK</span></a><p>Where Healing Begins Naturally</p></div><div><h4>Explore</h4>{footerLinks.map(([label, href]) => <a href={href} key={href}>{label}</a>)}</div><div><h4>Visit the clinic</h4><p className="clinic-address"><strong>Holistic Healthnook</strong><br />No. 88, S.V. Patel Road<br />Puducherry &ndash; 605001</p><a href="/automation">Sign in</a></div></div><div className="section-wrap footer-bottom"><span>&copy; 2026 Holistic Healthnook</span><p className="powered-by">Powered by <a href="https://technovahub.in/" target="_blank" rel="noopener noreferrer">TechnovaHub</a></p><div><a href="/privacy-policy">Privacy</a><a href="#terms">Terms</a></div></div></footer>
}
