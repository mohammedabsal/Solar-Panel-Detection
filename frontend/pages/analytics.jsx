import DashboardShell from '../components/DashboardShell'
import DashboardStat from '../components/DashboardStat'

const confidenceBands = [
  { label: '0.90 - 1.00', value: 84 },
  { label: '0.80 - 0.89', value: 68 },
  { label: '0.70 - 0.79', value: 52 },
  { label: '< 0.70', value: 28 },
]

export default function Analytics() {
  return (
    <DashboardShell activePath="/analytics" title="Performance telemetry" subtitle="Analytics Dashboard">
      <div className="layout-grid layout-grid--upload">
        <section className="panel">
          <div className="panel__card">
            <p className="section-label">Overview</p>
            <h3 className="panel__title">Detection confidence distribution</h3>
            <p className="panel__copy">Visualize how confident the solar panel model is across the latest batch of uploads.</p>
          </div>

          <div className="table-card">
            {confidenceBands.map((band) => (
              <div key={band.label} className="soft-card" style={{ marginTop: 14 }}>
                <div className="result-item__row">
                  <span>{band.label}</span>
                  <span>{band.value}%</span>
                </div>
                <div className="table" style={{ marginTop: 12, padding: 0 }}>
                  <div className="table__row" style={{ gridTemplateColumns: '1fr', borderTop: 0 }}>
                    <div style={{ height: 10, borderRadius: 999, background: 'rgba(255,255,255,0.08)' }}>
                      <div
                        style={{
                          width: `${band.value}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: 'linear-gradient(90deg, #22d3ee, #2563eb, #8b5cf6)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="metrics-grid">
          {[
            { label: 'Total panels', value: '12,480', hint: 'Across all processed uploads' },
            { label: 'Avg confidence', value: '0.91', hint: 'Model output quality' },
            { label: 'Videos processed', value: '342', hint: 'Frame-by-frame inference jobs' },
            { label: 'Images processed', value: '1,284', hint: 'Single-frame inspections' },
          ].map((item, index) => (
            <DashboardStat key={item.label} {...item} accent={index % 2 === 0 ? 'from-cyan-500 to-violet-600' : 'from-emerald-500 to-teal-600'} />
          ))}
        </section>
      </div>
    </DashboardShell>
  )
}
