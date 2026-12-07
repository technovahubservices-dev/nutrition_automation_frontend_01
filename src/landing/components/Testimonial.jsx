import Icon from './Icon.jsx'
import SectionHeading from './SectionHeading.jsx'

const reviews = [
  { label: 'Editable placeholder 01', text: 'Approved patient feedback can be added here when available.' },
  { label: 'Editable placeholder 02', text: 'Approved patient feedback can be added here when available.' },
  { label: 'Editable placeholder 03', text: 'Approved patient feedback can be added here when available.' },
]

export default function Testimonial() {
  return <section className="reviews-section section-band" id="reviews"><div className="section-wrap"><SectionHeading eyebrow="Patient experiences" title="Experiences That Inspire Healthier Choices" description="Every individual's journey is unique. Discover experiences shared by people who have received nutrition guidance." /><div className="reviews-grid">{reviews.map(review => <article className="review-card" key={review.label}><div className="stars" aria-label="Rating placeholder">★★★★★</div><blockquote>“{review.text}”</blockquote><strong>{review.label}</strong><span>Replace with approved review details</span><Icon className="review-quote">format_quote</Icon></article>)}</div></div></section>
}
