import Icon from './Icon.jsx'
import SectionHeading from './SectionHeading.jsx'
import { methods } from '../data/landingPageData.js'

function MethodCard({ item }) {
  return <article className="method-card"><span className="method-icon"><Icon>{item.icon}</Icon></span><span className="card-eyebrow">{item.badge}</span><h3>{item.title}</h3><p>{item.text}</p><div className="card-footer"><span>{item.footer}</span><Icon>arrow_forward</Icon></div></article>
}

export default function Methodology() {
  return <section className="section-band" id="methodology"><div className="section-wrap"><div className="heading-row"><SectionHeading eyebrow="Our approach · Rooted in wellness" title="Wellness that starts with the essentials" description="Evidence-informed nutrition, made personal and practical."/><a className="text-link" href="#science">Explore our approach <Icon>arrow_forward</Icon></a></div><div className="method-grid">{methods.map(item => <MethodCard item={item} key={item.title}/>)}</div></div></section>
}
