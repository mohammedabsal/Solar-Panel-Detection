import { motion } from 'framer-motion'

export default function DashboardStat({ label, value, hint, accent = 'from-cyan-500 to-blue-600' }) {
  const iconClass =
    accent.includes('emerald') ? 'stat-card__icon stat-card__icon--emerald' : accent.includes('violet') ? 'stat-card__icon stat-card__icon--violet' : 'stat-card__icon stat-card__icon--cyan'

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="stat-card"
    >
      <div className={`stat-card__bar ${accent.includes('emerald') ? 'stat-card__bar--emerald' : accent.includes('violet') ? 'stat-card__bar--violet' : 'stat-card__bar--cyan'}`} />
      <p className="stat-card__label">{label}</p>
      <div className="stat-card__row">
        <div>
          <h3 className="stat-card__value">{value}</h3>
          <p className="stat-card__hint">{hint}</p>
        </div>
        <div className={iconClass} />
      </div>
    </motion.div>
  )
}
