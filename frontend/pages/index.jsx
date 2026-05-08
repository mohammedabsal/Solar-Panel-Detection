import { useRouter } from 'next/router'
import { motion } from 'framer-motion'
import DashboardStat from '../components/DashboardStat'
import DashboardShell from '../components/DashboardShell'

export default function Home() {
  const router = useRouter()
  const stats = [
    { label: 'Model readiness', value: 'YOLOv8', hint: 'Finetuned solar panel detector', accent: 'from-cyan-500 to-sky-600' },
    { label: 'Fast inference', value: '< 300ms', hint: 'Optimized for image uploads', accent: 'from-emerald-500 to-teal-600' },
    { label: 'Aerial focus', value: 'SAHI ready', hint: 'Built for tiny rooftop panels', accent: 'from-fuchsia-500 to-violet-600' },
  ]

  const features = [
    'Drag-and-drop uploads for images and videos',
    'Bounding-box visualization with confidence scoring',
    'Frame-by-frame video processing pipeline',
    'Future-ready for analytics, history, and tracking',
  ]

  return (
    <DashboardShell activePath="/" title="Solar infrastructure intelligence" subtitle="Solar AI — Panel Detection">
      <div className="layout-grid layout-grid--landing">
        <section className="hero-card">
          <div className="hero-card__inner">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <p className="hero-badge">AI-powered rooftop inspection</p>
              <h2 className="hero-title">Detect solar panels from aerial imagery with a futuristic SaaS experience.</h2>
              <p className="hero-copy">
                Upload images or videos, visualize detections in real time, and prepare your platform for analytics,
                tracking, and geospatial expansion.
              </p>
            </motion.div>

            <div className="action-row">
              <button onClick={() => router.push('/upload')} className="button button--primary">
                Start upload
              </button>
              <a href="#platform-features" className="button button--secondary">
                Explore features
              </a>
            </div>

            <div className="stat-grid">
              {stats.map((item) => (
                <DashboardStat key={item.label} {...item} />
              ))}
            </div>
          </div>
        </section>

        <aside className="side-panel">
          <div className="side-panel__card">
            <p className="section-eyebrow">Mission control</p>
            <h3 className="side-panel__title">Modern dashboard stack</h3>
            <p className="section-copy">
              Built like a startup SaaS product with glassmorphism panels, luminous gradients, and scalable data flows.
            </p>
          </div>

          <div className="feature-list">
            {features.map((feature) => (
              <div key={feature} className="feature-list__item">
                {feature}
              </div>
            ))}
          </div>
        </aside>

        <section id="platform-features" className="feature-grid" style={{ gridColumn: '1 / -1' }}>
          {[
            { title: 'Landing page', text: 'Bold hero, platform stats, and clear call-to-action.' },
            { title: 'Upload dashboard', text: 'Dropzone, live status, and result summary in one view.' },
            { title: 'Future analytics', text: 'Ready for history, trends, and operational telemetry.' },
          ].map((card) => (
            <div key={card.title} className="feature-card">
              <p className="feature-card__eyebrow">Platform module</p>
              <h3 className="feature-card__title">{card.title}</h3>
              <p className="feature-card__text">{card.text}</p>
            </div>
          ))}
        </section>
      </div>
    </DashboardShell>
  )
}
