import { useNavigate } from 'react-router-dom';
import { SERVICES } from '../utils/formatters';

export default function ServicesPage({ stats, loading, onSelectService }) {
  const navigate = useNavigate();
  const byService = stats?.byService || [];

  const rows = SERVICES.map((serviceName) => {
    const match = byService.find((item) => item.service === serviceName);
    return (
      match || {
        service: serviceName,
        total: 0,
        open: 0,
        investigating: 0,
        resolved: 0,
        criticalActive: 0,
      }
    );
  });

  return (
    <div className="page-stack">
      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Service Health Breakdown</h2>
            <p className="panel-subtitle">
              Real-time incident distribution across monitored cloud services
            </p>
          </div>
        </div>

        {loading && <div className="loading-box">Loading service metrics...</div>}

        {!loading && (
          <div className="services-grid">
            {rows.map((svc) => {
              const active = svc.open + svc.investigating;
              const healthLabel =
                svc.criticalActive > 0
                  ? 'Critical Degradation'
                  : active > 0
                  ? 'Active Incidents'
                  : 'Operational';
              const healthClass =
                svc.criticalActive > 0
                  ? 'badge-critical'
                  : active > 0
                  ? 'badge-medium'
                  : 'status-resolved';

              return (
                <div key={svc.service} className="service-card">
                  <div className="service-card-top">
                    <h3 className="service-name">{svc.service}</h3>
                    <span className={`badge ${healthClass}`}>{healthLabel}</span>
                  </div>

                  <div className="service-metrics">
                    <div>
                      <span className="metric-num">{svc.total}</span>
                      <span className="metric-lbl">Total</span>
                    </div>
                    <div>
                      <span className="metric-num">{svc.open}</span>
                      <span className="metric-lbl">Open</span>
                    </div>
                    <div>
                      <span className="metric-num">{svc.investigating}</span>
                      <span className="metric-lbl">Investigating</span>
                    </div>
                    <div>
                      <span className="metric-num">{svc.resolved}</span>
                      <span className="metric-lbl">Resolved</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => {
                      onSelectService(svc.service);
                      navigate('/incidents');
                    }}
                  >
                    Filter {svc.service} Incidents
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
