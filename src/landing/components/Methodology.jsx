import Icon from './Icon.jsx'
import SectionHeading from './SectionHeading.jsx'
import { methods } from '../data/landingPageData.js'

export default function Methodology() {
  return <section className="section-band" id="methodology"><div className="section-wrap"><SectionHeading eyebrow="Our methodology" title="A Personalized Approach to Better Health" description="Every health journey is different. Our methodology combines individual assessment, personalized nutrition and continuous guidance to help you build practical and sustainable habits." /><div className="method-grid five-step-grid">{methods.map((item, index) => <article className="method-card" key={item.title}><span className="method-step">0{index + 1}</span><span className="method-icon"><Icon>{item.icon}</Icon></span><span className="card-eyebrow">{item.badge}</span><h3>{item.title}</h3><p>{item.text}</p><div className="card-footer"><span>{item.footer}</span><Icon>arrow_forward</Icon></div></article>)}</div></div></section>
}
