import { Link } from 'react-router-dom';
import {
  formatDateTime,
  getSeverityClass,
  getSlaInfo,
  getStatusClass,
  STATUSES,
} from '../utils/formatters';

export default function IncidentCard({
  incident,
  onEdit,
  onDelete,
  onStatusChange,
  busyId,
}) {
  const sla = getSlaInfo(incident);
  const isBusy = busyId === incident._id;

  return (
    <article className="incident-card">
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
            aria-label={`Change status for ${incident.title}`}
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
            onClick={() => onDelete(incident)}
          >
            Delete
          </button>
        </div>
      </div>

      <h3 className="incident-title">
        <Link to={`/incidents/${incident._id}`} className="incident-title-link">
          {incident.title}
        </Link>
      </h3>

      <p className="incident-description">{incident.description}</p>

      <div className="incident-meta">
        <span>
          <strong>Assignee:</strong> {incident.assignee || 'Unassigned'}
        </span>
        <span>
          <strong>SLA Target:</strong> {formatDateTime(incident.dueDate)}
        </span>
        <span>
          <strong>Created:</strong> {formatDateTime(incident.createdAt)}
        </span>
        {incident.resolvedAt && (
          <span>
            <strong>Resolved:</strong> {formatDateTime(incident.resolvedAt)}
          </span>
        )}
      </div>
    </article>
  );
}
