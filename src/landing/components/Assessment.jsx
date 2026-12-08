import { useState } from 'react'
import Icon from './Icon.jsx'

const initialForm = { fullName: '', phone: '', email: '', consultationType: 'online', preferredDate: '', message: '' }
export const CONSULTATION_RECIPIENT = 'clinic-email-placeholder@example.com'
const CONSULTATION_SUBJECT = 'New Consultation Request - Holistic Healthnook'

export default function Assessment() {
  const [form, setForm] = useState(initialForm)
  const [state, setState] = useState({ status: 'idle', message: '' })
  const update = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }))
  function handleSubmit(event) {
    event.preventDefault()
    const submittedAt = new Date().toLocaleString()
    const body = [
      `Patient name: ${form.fullName}`,
      `Phone number: ${form.phone}`,
      `Email address: ${form.email}`,
      `Consultation type: ${form.consultationType}`,
      `Preferred date: ${form.preferredDate}`,
      `Consultation message: ${form.message}`,
      `Submission date: ${submittedAt}`,
    ].join('\n')
    const mailto = `mailto:${CONSULTATION_RECIPIENT}?subject=${encodeURIComponent(CONSULTATION_SUBJECT)}&body=${encodeURIComponent(body)}`
    window.location.href = mailto
    setForm(initialForm)
    setState({ status: 'info', message: 'Your email application should open with the request. Please review the details and send the email.' })
  }
  return <section className="section-wrap contact-section" id="contact"><div className="contact-copy"><p className="eyebrow eyebrow-light">Let's begin your health journey</p><h2>Take the First Step Towards Personalized Nutrition</h2><p>Have questions or want to begin your nutrition journey? Get in touch with Holistic Healthnook to enquire about a personalized consultation.</p><ul><li><Icon>check_circle</Icon>Personalized guidance</li><li><Icon>check_circle</Icon>Practical next steps</li><li><Icon>check_circle</Icon>Ongoing support</li></ul></div><form className="lead-form consultation-form" onSubmit={handleSubmit} aria-busy={state.status === 'loading'}><h3>Book a Consultation</h3><p>Share a few details and our team will follow up.</p><label htmlFor="contact-name">Full Name</label><input id="contact-name" name="fullName" value={form.fullName} onChange={update} required autoComplete="name" /><label htmlFor="contact-phone">Phone Number / WhatsApp</label><input id="contact-phone" name="phone" value={form.phone} onChange={update} required inputMode="tel" autoComplete="tel" /><label htmlFor="contact-email">Email Address</label><input id="contact-email" name="email" type="email" value={form.email} onChange={update} required autoComplete="email" /><label htmlFor="contact-type">Consultation Type</label><select id="contact-type" name="consultationType" value={form.consultationType} onChange={update}><option value="online">Online Consultation</option><option value="in-person">In-person Consultation</option></select><label htmlFor="contact-date">Preferred Consultation Date</label><input id="contact-date" name="preferredDate" type="date" value={form.preferredDate} onChange={update} required /><label htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" value={form.message} onChange={update} required rows="4" placeholder="Tell us how we can support you" /><button type="submit" disabled={state.status === 'loading'}>{state.status === 'loading' ? 'Sending…' : 'Book a Consultation'} <Icon>arrow_forward</Icon></button>{state.message && <p className={`form-feedback ${state.status}`} role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p>}</form></section>
}
