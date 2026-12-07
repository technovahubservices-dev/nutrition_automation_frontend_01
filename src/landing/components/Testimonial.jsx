import Icon from './Icon.jsx'

const results = [['Energy', 'Feeling more vibrant'], ['Digestion', 'More comfortable'], ['Consistency', 'Habits that stick']]

export default function Testimonial() {
  return <section className="section-band" id="stories"><div className="section-wrap"><article className="testimonial"><div className="member"><div className="avatar">ER</div><div className="stars" aria-label="5 out of 5 stars">★★★★★</div><strong>Elena Rostova</strong><span>Holistic Healthnook member · 6 months</span></div><div className="quote"><Icon>format_quote</Icon><blockquote>“I have more energy and feel confident making choices that work for me. The small, steady changes made all the difference.”</blockquote><div className="results">{results.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div></div></article></div></section>
}
