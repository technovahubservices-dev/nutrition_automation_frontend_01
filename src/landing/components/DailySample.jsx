import Icon from './Icon.jsx'
import SectionHeading from './SectionHeading.jsx'
import MealCard from './MealCard.jsx'
import { meals } from '../data/landingPageData.js'

export default function DailySample() {
  return <section className="section-wrap daily-section" id="daily-sample"><div className="heading-row" id="meal-plans"><SectionHeading eyebrow="A taste of the plan" title="A day, made delicious" description="Flexible meal inspiration built around nourishing ingredients."/><a className="text-link" href="#meal-plans">View all meal plans <Icon>arrow_forward</Icon></a></div><div className="macro-panel"><div><span className="card-eyebrow">A balanced day</span><strong>1,850 <small>daily kcal</small></strong></div><div className="macro-bar"><span/><span/><span/></div><div className="macro-legend"><span><i className="protein"/>Protein <b>25%</b></span><span><i className="fats"/>Healthy fats <b>35%</b></span><span><i className="carbs"/>Complex carbs <b>40%</b></span></div></div><div className="meal-grid">{meals.map(meal => <MealCard meal={meal} key={meal.name}/>)}</div></section>
}
