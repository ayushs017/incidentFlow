import { useEffect, useState } from 'react';
import { SERVICES, SEVERITIES, STATUSES, toDatetimeLocalValue } from '../utils/formatters';

export default function IncidentModal({
  isOpen,
  initialIncident,
  onClose,
  onSubmit,
  submitting,
}) {
  const isEditing = Boolean(initialIncident?._id);

  const [form, setForm] = useState({
    title: '',
    description: '',
    service: SERVICES[0],
    severity: 'Medium',
    status: 'Open',
    assignee: '',
    dueDate: toDatetimeLocalValue(),
  });
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setFormError('');
    if (initialIncident) {
      setForm({
        title: initialIncident.title || '',
        description: initialIncident.description || '',
        service: initialIncident.service || SERVICES[0],
        severity: initialIncident.severity || 'Medium',
        status: initialIncident.status || 'Open',
        assignee: initialIncident.assignee || '',
        dueDate: toDatetimeLocalValue(initialIncident.dueDate),
      });
    } else {
      setForm({
        title: '',
        description: '',
        service: SERVICES[0],
        severity: 'Medium',
        status: 'Open',
        assignee: '',
        dueDate: toDatetimeLocalValue(),
      });
    }
  }, [isOpen, initialIncident]);

  if (!isOpen) return null;

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    const trimmedTitle = form.title.trim();
    const trimmedDescription = form.description.trim();

    if (trimmedTitle.length < 3) {
      setFormError('Title must be at least 3 characters.');
      return;
    }
    if (trimmedDescription.length < 5) {
      setFormError('Description must be at least 5 characters.');
      return;
    }
    if (!form.dueDate) {
      setFormError('Please select a valid SLA target due date.');
      return;
    }

    setFormError('');
    await onSubmit({
      title: trimmedTitle,
      description: trimmedDescription,
      service: form.service,
      severity: form.severity,
      status: form.status,
      assignee: form.assignee.trim() || 'Unassigned',
      dueDate: new Date(form.dueDate).toISOString(),
    });
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-panel">
        <div className="modal-header">
          <h2 id="modal-title" className="modal-title">
            {isEditing ? 'Edit Incident' : 'Log New Incident'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="modal-form">
          {formError && <div className="form-alert">{formError}</div>}

          <div className="form-group">
            <label htmlFor="inc-title" className="label">
              Incident Title *
            </label>
            <input
              id="inc-title"
              type="text"
              className="input"
              placeholder="e.g., API Gateway 502 spike in ap-south-1"
              value={form.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              maxLength={140}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="inc-description" className="label">
              Description &amp; Impact *
            </label>
            <textarea
              id="inc-description"
              className="textarea"
              rows={3}
              placeholder="Summarize impact, affected endpoints, and current mitigation notes..."
              value={form.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              maxLength={2000}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="inc-service" className="label">
                Affected Service *
              </label>
              <select
                id="inc-service"
                className="select"
                value={form.service}
                onChange={(e) => handleFieldChange('service', e.target.value)}
              >
                {SERVICES.map((service) => (
                  <option key={service} value={service}>
                    {service}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="inc-severity" className="label">
                Severity *
              </label>
              <select
                id="inc-severity"
                className="select"
                value={form.severity}
                onChange={(e) => handleFieldChange('severity', e.target.value)}
              >
                {SEVERITIES.map((severity) => (
                  <option key={severity} value={severity}>
                    {severity}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="inc-status" className="label">
                Status *
              </label>
              <select
                id="inc-status"
                className="select"
                value={form.status}
                onChange={(e) => handleFieldChange('status', e.target.value)}
              >
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="inc-assignee" className="label">
                Assignee
              </label>
              <input
                id="inc-assignee"
                type="text"
                className="input"
                placeholder="e.g., Aarav Mehta"
                value={form.assignee}
                onChange={(e) => handleFieldChange('assignee', e.target.value)}
                maxLength={80}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="inc-dueDate" className="label">
              SLA Target Due Date *
            </label>
            <input
              id="inc-dueDate"
              type="datetime-local"
              className="input"
              value={form.dueDate}
              onChange={(e) => handleFieldChange('dueDate', e.target.value)}
              required
            />
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : isEditing ? 'Save Changes' : 'Log Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
