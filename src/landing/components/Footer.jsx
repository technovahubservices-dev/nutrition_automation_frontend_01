import Icon from './Icon.jsx'

const footerGroups = [
  { title: 'Explore', links: [['Meal plans', '#meal-plans'], ['Daily sample menu', '#daily-sample'], ['Our approach', '#methodology']] },
  { title: 'Learn', links: [['Nutrition science', '#science'], ['Member stories', '#stories'], ['Get started', '#assessment']] },
]

export default function Footer() {
  return <footer className="site-footer"><div className="section-wrap footer-grid"><div className="footer-about"><a className="brand" href="#top"><span className="brand-mark"><Icon>spa</Icon></span><span>NutriLife</span></a><p>Modern nutrition guidance for a more nourished, energized everyday life.</p><span className="footer-badge">Made for real life</span></div>{footerGroups.map(group => <div key={group.title}><h4>{group.title}</h4>{group.links.map(([label, href]) => <a href={href} key={label}>{label}</a>)}</div>)}<div className="newsletter"><h4>Notes for your wellbeing</h4><p>Seasonal recipes and practical nutrition ideas, occasionally.</p><form onSubmit={event => event.preventDefault()}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" placeholder="Your email address"/><button type="submit">Join</button></form></div></div><div className="section-wrap footer-bottom"><span>© 2025 NutriLife Wellness Institute</span><div><a href="#privacy">Privacy</a><a href="#terms">Terms</a><a href="#disclosures">Disclosures</a></div></div></footer>
}
