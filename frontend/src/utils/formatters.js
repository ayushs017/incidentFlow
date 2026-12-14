export const SERVICES = ['API Gateway', 'Database', 'Auth Service', 'Storage', 'Frontend'];
export const SEVERITIES = ['Low', 'Medium', 'High', 'Critical'];
export const STATUSES = ['Open', 'Investigating', 'Resolved'];

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toDatetimeLocalValue(value) {
  if (!value) {
    const defaultDate = new Date(Date.now() + 4 * 60 * 60 * 1000);
    return formatForInput(defaultDate);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return formatForInput(date);
}

function formatForInput(date) {
  const pad = (n) => String(n).padStart(2, '0');
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export function getSlaInfo(incident) {
  if (!incident?.dueDate) {
    return { label: 'No SLA', isOverdue: false };
  }
  if (incident.status === 'Resolved') {
    return { label: 'SLA Closed', isOverdue: false };
  }
  const diffMs = new Date(incident.dueDate).getTime() - Date.now();
  const absMinutes = Math.round(Math.abs(diffMs) / 60000);

  if (diffMs < 0) {
    if (absMinutes < 60) {
      return { label: `Overdue by ${absMinutes}m`, isOverdue: true };
    }
    const hours = Math.floor(absMinutes / 60);
    if (hours < 24) {
      return { label: `Overdue by ${hours}h`, isOverdue: true };
    }
    const days = Math.floor(hours / 24);
    return { label: `Overdue by ${days}d`, isOverdue: true };
  }

  if (absMinutes < 60) {
    return { label: `Due in ${absMinutes}m`, isOverdue: false };
  }
  const hours = Math.floor(absMinutes / 60);
  if (hours < 24) {
    return { label: `Due in ${hours}h`, isOverdue: false };
  }
  const days = Math.floor(hours / 24);
  return { label: `Due in ${days}d`, isOverdue: false };
}

export function getSeverityClass(severity) {
  switch (severity) {
    case 'Critical':
      return 'badge-critical';
    case 'High':
      return 'badge-high';
    case 'Medium':
      return 'badge-medium';
    case 'Low':
    default:
      return 'badge-low';
  }
}

export function getStatusClass(status) {
  switch (status) {
    case 'Resolved':
      return 'status-resolved';
    case 'Investigating':
      return 'status-investigating';
    case 'Open':
    default:
      return 'status-open';
  }
}
