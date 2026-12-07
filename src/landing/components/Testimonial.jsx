import Icon from './Icon.jsx'
import SectionHeading from './SectionHeading.jsx'

const highlights = [
  { icon: 'person_search', title: 'Personalized Nutrition Guidance', text: 'Support shaped around your health goals, preferences and everyday routine.' },
  { icon: 'eco', title: 'Practical Healthy Habits', text: 'Clear, realistic nutrition steps that are easier to carry into daily life.' },
  { icon: 'messages_square', title: 'Ongoing Nutrition Support', text: 'Thoughtful follow-up guidance to help you stay supported as your needs evolve.' },
]

export default function Testimonial() {
  return <section className="reviews-section section-band" id="reviews"><div className="section-wrap"><SectionHeading eyebrow="Our approach" title="Guidance Designed Around Your Health Journey" description="Explore the practical, personalized support available through Holistic Healthnook nutrition consultations." /><div className="reviews-grid">{highlights.map(highlight => <article className="review-card" key={highlight.title}><span className="review-icon"><Icon>{highlight.icon}</Icon></span><h3>{highlight.title}</h3><p>{highlight.text}</p></article>)}</div></div></section>
}
