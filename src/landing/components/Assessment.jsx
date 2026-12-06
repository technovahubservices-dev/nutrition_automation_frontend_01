import Icon from './Icon.jsx'

const benefits = ['A personalized starter blueprint', 'Direct dietitian messaging access', 'Grocery and prep guides', 'Pause or cancel anytime']

export default function Assessment() {
  function handleSubmit(event) { event.preventDefault(); window.alert('Thanks! Your nutrition guide is on its way.') }
  return <section className="section-wrap assessment" id="assessment"><div className="assessment-copy"><p className="eyebrow eyebrow-light">Your first step, on us</p><h2>Start your 7-day vitality challenge</h2><p>Get a practical starter guide with plant-rich meal inspiration, simple prep tips, and support to begin building a routine.</p><ul>{benefits.map(item => <li key={item}><Icon>check_circle</Icon>{item}</li>)}</ul></div><form className="lead-form" onSubmit={handleSubmit}><h3>Get your free guide</h3><p>Enter your email and we’ll send it right over.</p><label htmlFor="lead-email">Email address</label><input id="lead-email" type="email" placeholder="name@example.com" required/><button type="submit">Send me the guide <Icon>arrow_forward</Icon></button><small>Your details stay private. Unsubscribe anytime.</small></form></section>
}
