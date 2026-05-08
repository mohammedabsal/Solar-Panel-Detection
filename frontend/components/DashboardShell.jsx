import { motion } from 'framer-motion'
import { useRouter } from 'next/router'

const navItems = [
  { label: 'Overview', href: '/' },
  { label: 'Upload', href: '/upload' },
  { label: 'Analytics', href: '/analytics' },
  { label: 'History', href: '/history' },
]

export default function DashboardShell({ title, subtitle, children, activePath = '/' }) {
  const router = useRouter()

  return (
    <div className="app-shell">
      <div className="app-shell__bg" aria-hidden="true">
        <div className="app-shell__orb app-shell__orb--cyan" />
        <div className="app-shell__orb app-shell__orb--violet" />
        <div className="app-shell__orb app-shell__orb--sky" />
      </div>

      <div className="app-shell__frame">
        <aside className="app-shell__sidebar">
          <div className="app-shell__sidebar-card">
            <div className="brand">
              <div className="brand__mark">S</div>
              <div>
                <p className="brand__eyebrow">Solar AI</p>
                <h1 className="brand__title">Panel Intelligence</h1>
              </div>
            </div>

            <div className="status-card">
              <p className="status-card__label">System status</p>
              <div className="status-card__row">
                <span className="status-card__dot" />
                Backend connected
              </div>
              <p className="status-card__text">YOLOv8 solar detector ready for image and video inference.</p>
            </div>

            <nav className="nav">
              {navItems.map((item) => {
                const active = activePath === item.href
                return (
                  <button
                    key={item.href}
                    onClick={() => router.push(item.href)}
                    className={`nav__item ${active ? 'nav__item--active' : ''}`}
                  >
                    <span>{item.label}</span>
                    <span className={`nav__dot ${active ? 'nav__dot--active' : ''}`} />
                  </button>
                )
              })}
            </nav>

            <div className="pipeline">
              <p className="pipeline__label section-label">Pipeline</p>
              <div className="pipeline__steps">
                {['Upload ingestion', 'YOLO inference', 'Bounding-box render', 'Result export'].map((step, index) => (
                  <div key={step} className="pipeline__step">
                    <span className="pipeline__index">{index + 1}</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <div className="app-shell__content">
          <header className="app-shell__header">
            <div className="app-shell__header-row">
              <div>
                <p className="section-eyebrow">{title}</p>
                <h2 className="app-shell__title">{subtitle}</h2>
              </div>

              <div className="app-shell__chips">
                <div className="chip">GPU ready</div>
                <div className="chip">SAHI enabled</div>
                <div className="chip">Real-time output</div>
              </div>
            </div>
          </header>

          <motion.main
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="content-anim"
          >
            {children}
          </motion.main>
        </div>
      </div>
    </div>
  )
}
