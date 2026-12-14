import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchIncidentById } from '../api/incidentApi';
import {
  formatDateTime,
  getSeverityClass,
  getSlaInfo,
  getStatusClass,
  STATUSES,
} from '../utils/formatters';

export default function IncidentDetailPage({
  onEdit,
  onDelete,
  onStatusChange,
  busyId,
  refreshTrigger,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchIncidentById(id);
        if (active) {
          setIncident(res.data);
        }
      } catch (err) {
        if (active) {
          setError(err.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, refreshTrigger]);

  if (loading) {
    return <div className="loading-box">Loading incident details...</div>;
  }

  if (error || !incident) {
    return (
      <div className="panel">
        <div className="error-banner">
          <span>{error || 'Incident not found'}</span>
          <Link to="/incidents" className="btn btn-secondary btn-sm">
            Back to Incidents
          </Link>
        </div>
      </div>
    );
  }

  const sla = getSlaInfo(incident);
  const isBusy = busyId === incident._id;

  return (
    <div className="page-stack">
      <div className="detail-breadcrumb">
        <Link to="/incidents" className="link-btn">
          ← Back to Incidents
        </Link>
      </div>

      <section className="panel detail-panel">
        <div className="incident-card-header">
          <div className="incident-badges">
            <span className={`badge ${getSeverityClass(incident.severity)}`}>
              {incident.severity}
            </span>
            <span className={`status-pill ${getStatusClass(incident.status)}`}>
              {incident.status}
            </span>
            <span className="service-tag">{incident.service}</span>
            <span className={`sla-tag ${sla.isOverdue ? 'sla-overdue' : ''}`}>
              {sla.label}
            </span>
          </div>

          <div className="incident-actions">
            <select
              aria-label="Update incident status"
              className="select select-compact"
              value={incident.status}
              disabled={isBusy}
              onChange={(e) => onStatusChange(incident._id, e.target.value)}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={isBusy}
              onClick={() => onEdit(incident)}
            >
              Edit
            </button>

            <button
              type="button"
              className="btn btn-danger-ghost btn-sm"
              disabled={isBusy}
              onClick={async () => {
                const removed = await onDelete(incident);
                if (removed) {
                  navigate('/incidents');
                }
              }}
            >
              Delete
            </button>
          </div>
        </div>

        <h2 className="detail-title">{incident.title}</h2>
        <p className="detail-description">{incident.description}</p>

        <dl className="detail-grid">
          <div className="detail-item">
            <dt>Incident ID</dt>
            <dd className="mono">{incident._id}</dd>
          </div>
          <div className="detail-item">
            <dt>Affected Service</dt>
            <dd>{incident.service}</dd>
          </div>
          <div className="detail-item">
            <dt>Assigned Engineer</dt>
            <dd>{incident.assignee || 'Unassigned'}</dd>
          </div>
          <div className="detail-item">
            <dt>SLA Target Due</dt>
            <dd>{formatDateTime(incident.dueDate)}</dd>
          </div>
          <div className="detail-item">
            <dt>Created At</dt>
            <dd>{formatDateTime(incident.createdAt)}</dd>
          </div>
          <div className="detail-item">
            <dt>Resolved At</dt>
            <dd>{formatDateTime(incident.resolvedAt)}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
