import { useState } from 'react'
import Icon from './Icon.jsx'

const initialForm = { fullName: '', phone: '', email: '', consultationType: 'online', preferredDate: '', message: '' }

export default function Assessment() {
  const [form, setForm] = useState(initialForm)
  const [state, setState] = useState({ status: 'idle', message: '' })
  const update = event => setForm(previous => ({ ...previous, [event.target.name]: event.target.value }))
  async function handleSubmit(event) {
    event.preventDefault(); setState({ status: 'loading', message: '' })
    try {
      const response = await fetch('/api/contact-enquiries', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const payload = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(payload.message || 'Please check the form and try again.')
      setForm(initialForm); setState({ status: 'success', message: 'Thank you. Your consultation enquiry has been received.' })
    } catch (error) { setState({ status: 'error', message: error.message || 'We could not send your enquiry. Please try again.' }) }
  }
  return <section className="section-wrap contact-section" id="contact"><div className="contact-copy"><p className="eyebrow eyebrow-light">Let's begin your health journey</p><h2>Take the First Step Towards Personalized Nutrition</h2><p>Have questions or want to begin your nutrition journey? Get in touch with Holistic Healthnook to enquire about a personalized consultation.</p><ul><li><Icon>check_circle</Icon>Personalized guidance</li><li><Icon>check_circle</Icon>Practical next steps</li><li><Icon>check_circle</Icon>Ongoing support</li></ul></div><form className="lead-form consultation-form" onSubmit={handleSubmit} aria-busy={state.status === 'loading'}><h3>Book a Consultation</h3><p>Share a few details and our team will follow up.</p><label htmlFor="contact-name">Full Name</label><input id="contact-name" name="fullName" value={form.fullName} onChange={update} required autoComplete="name" /><label htmlFor="contact-phone">Phone Number / WhatsApp</label><input id="contact-phone" name="phone" value={form.phone} onChange={update} required inputMode="tel" autoComplete="tel" /><label htmlFor="contact-email">Email Address</label><input id="contact-email" name="email" type="email" value={form.email} onChange={update} required autoComplete="email" /><label htmlFor="contact-type">Consultation Type</label><select id="contact-type" name="consultationType" value={form.consultationType} onChange={update}><option value="online">Online Consultation</option><option value="in-person">In-person Consultation</option></select><label htmlFor="contact-date">Preferred Consultation Date</label><input id="contact-date" name="preferredDate" type="date" value={form.preferredDate} onChange={update} required /><label htmlFor="contact-message">Message</label><textarea id="contact-message" name="message" value={form.message} onChange={update} required rows="4" placeholder="Tell us how we can support you" /><button type="submit" disabled={state.status === 'loading'}>{state.status === 'loading' ? 'Sending…' : 'Book a Consultation'} <Icon>arrow_forward</Icon></button>{state.message && <p className={`form-feedback ${state.status}`} role={state.status === 'error' ? 'alert' : 'status'}>{state.message}</p>}</form></section>
}
