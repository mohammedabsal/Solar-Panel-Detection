import DashboardShell from '../components/DashboardShell'

const historyRows = [
  { name: 'drone_rooftop_001.mp4', type: 'Video', count: '48 panels', status: 'Complete', time: '1.8s' },
  { name: 'aerial_site_023.jpg', type: 'Image', count: '7 panels', status: 'Complete', time: '0.3s' },
  { name: 'solar_field_scan_104.png', type: 'Image', count: '21 panels', status: 'Complete', time: '0.4s' },
  { name: 'warehouse_cam_88.mov', type: 'Video', count: '12 panels', status: 'Queued', time: '--' },
]

export default function History() {
  return (
    <DashboardShell activePath="/history" title="Archive and audit trail" subtitle="History Dashboard">
      <section className="table-card">
        <div className="panel__card">
          <p className="section-label">Recent jobs</p>
          <h3 className="panel__title">Processed uploads</h3>
          <p className="panel__copy">A visual archive of uploaded solar inspection jobs and their processing state.</p>
        </div>

        <div className="table">
          <div className="table__header table-meta">
            <span>File</span>
            <span>Type</span>
            <span>Detections</span>
            <span>Status</span>
            <span>Time</span>
          </div>

          <div>
            {historyRows.map((row) => (
              <div key={row.name} className="table__row">
                <span>{row.name}</span>
                <span>{row.type}</span>
                <span>{row.count}</span>
                <span className={row.status === 'Complete' ? 'table__status--complete' : 'table__status--queued'}>{row.status}</span>
                <span>{row.time}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </DashboardShell>
  )
}
