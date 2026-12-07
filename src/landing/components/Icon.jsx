import {
  Activity, ArrowRight, BatteryCharging, BookOpenCheck, Brain, CheckCircle2, ClipboardCheck, ClipboardList,
  Droplet, HandHeart, Heart, HeartHandshake, HeartPulse, Leaf, Menu, MessageSquare, NotebookPen, Pill, Quote, Scale,
  SearchCheck, ShieldCheck, Sprout, Stethoscope, UserRoundSearch, X, Circle,
} from 'lucide-react'

const icons = {
  arrow_forward: ArrowRight, health_and_safety: ShieldCheck, spa: Sprout, favorite: Heart, check_circle: CheckCircle2,
  restaurant: ClipboardList, fact_check: ClipboardCheck, shield_moon: HeartPulse, self_improvement: Brain,
  bloodtype: Droplet, ecg_heart: Activity, digest_on: Activity, nutrition: Pill, monitor_weight: Scale, battery_alert: BatteryCharging,
  science: BookOpenCheck, person_check: HandHeart, volunteer_activism: HeartHandshake, eco: Leaf,
  person_search: UserRoundSearch, support_agent: MessageSquare, messages_square: MessageSquare, format_quote: Quote, close: X, menu: Menu,
  forum: NotebookPen, edit_note: NotebookPen, follow_the_signs: ArrowRight, search_check: SearchCheck, stethoscope: Stethoscope,
}

export default function Icon({ children, className = '' }) {
  const IconComponent = icons[children] || Circle
  return <IconComponent aria-hidden="true" className={`icon ${className}`} strokeWidth={1.8} />
}
