import { NavLink } from 'react-router-dom';

export default function Sidebar({ stats, isOpen, onClose, onCreateClick }) {
  const activeCount = (stats?.open || 0) + (stats?.investigating || 0);

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} aria-hidden="true" />}
      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-mark">IF</div>
          <div>
            <div className="brand-title">IncidentFlow</div>
            <div className="brand-subtitle">Cloud Ops &amp; SLA</div>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-primary sidebar-cta"
          onClick={() => {
            onCreateClick();
            onClose();
          }}
        >
          + Log Incident
        </button>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          <NavLink
            to="/"
            end
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
          >
            <span>Dashboard</span>
          </NavLink>

          <NavLink
            to="/incidents"
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
          >
            <span>Incidents</span>
            {activeCount > 0 && <span className="nav-pill">{activeCount}</span>}
          </NavLink>

          <NavLink
            to="/services"
            onClick={onClose}
            className={({ isActive }) => `nav-item ${isActive ? 'nav-item-active' : ''}`}
          >
            <span>Services Health</span>
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sla-summary-box">
            <div className="sla-summary-label">Resolution Rate</div>
            <div className="sla-summary-value">{stats?.resolutionRate ?? 0}%</div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${stats?.resolutionRate ?? 0}%` }}
              />
            </div>
            {(stats?.overdueSla || 0) > 0 && (
              <div className="sla-summary-warn">
                {stats.overdueSla} SLA overdue
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
