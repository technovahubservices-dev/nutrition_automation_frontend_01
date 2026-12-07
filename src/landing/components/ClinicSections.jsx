import Icon from './Icon.jsx'

const conditions = [
  ['bloodtype', 'Diabetes & Blood Sugar'], ['ecg_heart', 'Hormonal Imbalances'], ['digest_on', 'Digestive Issues'],
  ['nutrition', 'Nutrient Deficiencies'], ['monitor_weight', 'Weight Management'], ['battery_alert', 'Fatigue & Wellness'],
]
const reasons = [
  ['spa', 'Root-Cause Focused Care'], ['science', 'Evidence-Based Nutrition'], ['person_check', 'Patient-Friendly Guidance'], ['volunteer_activism', 'Compassionate Support'],
]

export default function ClinicSections() {
  return <>
    <section className="clinic-list-section section-wrap"><div className="clinic-list-heading"><div><p className="eyebrow">Whole-person care</p><h2>Conditions We Support</h2></div><p>Nutrition and lifestyle guidance for the health concerns you bring to us.</p></div><div className="clinic-list-grid">{conditions.map(([icon, label]) => <article className="clinic-list-card" key={label}><span className="clinic-list-icon"><Icon>{icon}</Icon></span><span>{label}</span></article>)}</div></section>
    <section className="why-section section-band"><div className="section-wrap why-layout"><div><p className="eyebrow">Why choose Holistic Healthnook?</p><h2>Why Choose Holistic Healthnook?</h2><p className="why-intro">Care that listens carefully, explains clearly and supports sustainable steps forward.</p></div><div className="why-grid">{reasons.map(([icon, label]) => <article key={label}><span className="why-icon"><Icon>{icon}</Icon></span><h3>{label}</h3></article>)}</div></div></section>
    <section className="closing-banner section-wrap"><span className="closing-icon"><Icon>eco</Icon></span><div><h2>Your Health. Your Balance. Your Healing.</h2><p>Guided naturally, supported scientifically.</p><strong>Consultation by Appointment</strong></div></section>
  </>
}
