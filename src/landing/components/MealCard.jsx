export default function MealCard({ meal }) {
  return <article className="meal-card"><div className="meal-image"><img src={meal.image} alt={meal.name}/><span>{meal.time}</span></div><div className="meal-body"><p className="card-eyebrow">{meal.label}</p><h3>{meal.name}</h3><p>{meal.description}</p><div className="tag-list">{meal.tags.map(tag => <span key={tag}>{tag}</span>)}</div></div></article>
}
