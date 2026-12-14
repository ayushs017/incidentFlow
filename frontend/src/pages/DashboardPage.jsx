import { Link } from 'react-router-dom';
import StatsCards from '../components/StatsCards';
import IncidentCard from '../components/IncidentCard';
import EmptyState from '../components/EmptyState';

export default function DashboardPage({
  incidents,
  stats,
  loading,
  error,
  onRetry,
  onCreateClick,
  onEdit,
  onDelete,
  onStatusChange,
  busyId,
}) {
  const activeIncidents = incidents
    .filter((item) => item.status !== 'Resolved')
    .slice(0, 5);

  return (
    <div className="page-stack">
      <StatsCards stats={stats} />

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Resolution Progress</h2>
            <p className="panel-subtitle">
              {stats?.resolved ?? 0} of {stats?.total ?? 0} incidents resolved
            </p>
          </div>
          <span className="progress-percent">{stats?.resolutionRate ?? 0}%</span>
        </div>
        <div className="progress-track progress-track-lg">
          <div
            className="progress-fill"
            style={{ width: `${stats?.resolutionRate ?? 0}%` }}
          />
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Active Incident Queue</h2>
            <p className="panel-subtitle">
              Open and investigating incidents ordered by nearest SLA target
            </p>
          </div>
          <Link to="/incidents" className="link-btn">
            View all incidents →
          </Link>
        </div>

        {loading && <div className="loading-box">Loading incident telemetry...</div>}

        {!loading && error && (
          <div className="error-banner">
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && activeIncidents.length === 0 && (
          <EmptyState
            title="No active incidents"
            message="All logged incidents are resolved, or no incidents have been created yet."
            actionLabel="Log First Incident"
            onAction={onCreateClick}
          />
        )}

        {!loading && !error && activeIncidents.length > 0 && (
          <div className="incident-list">
            {activeIncidents.map((incident) => (
              <IncidentCard
                key={incident._id}
                incident={incident}
                onEdit={onEdit}
                onDelete={onDelete}
                onStatusChange={onStatusChange}
                busyId={busyId}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
