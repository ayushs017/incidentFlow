import { SERVICES, SEVERITIES, STATUSES } from '../utils/formatters';

export default function FilterBar({ filters, onChange, onReset }) {
  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.severity !== 'All' ||
    filters.service !== 'All';

  return (
    <section className="filter-bar" aria-label="Search and filter incidents">
      <div className="filter-search">
        <label htmlFor="incident-search" className="sr-only">
          Search incidents
        </label>
        <input
          id="incident-search"
          type="search"
          className="input"
          placeholder="Search by title, description, service, or assignee..."
          value={filters.search}
          onChange={(e) => onChange({ search: e.target.value })}
        />
      </div>

      <div className="filter-controls">
        <select
          aria-label="Filter by status"
          className="select"
          value={filters.status}
          onChange={(e) => onChange({ status: e.target.value })}
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by severity"
          className="select"
          value={filters.severity}
          onChange={(e) => onChange({ severity: e.target.value })}
        >
          <option value="All">All Severities</option>
          {SEVERITIES.map((severity) => (
            <option key={severity} value={severity}>
              {severity}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by service"
          className="select"
          value={filters.service}
          onChange={(e) => onChange({ service: e.target.value })}
        >
          <option value="All">All Services</option>
          {SERVICES.map((service) => (
            <option key={service} value={service}>
              {service}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort incidents"
          className="select"
          value={`${filters.sortBy}:${filters.order}`}
          onChange={(e) => {
            const [sortBy, order] = e.target.value.split(':');
            onChange({ sortBy, order });
          }}
        >
          <option value="dueDate:asc">SLA Due Date (Earliest)</option>
          <option value="dueDate:desc">SLA Due Date (Latest)</option>
          <option value="severity:desc">Severity (Highest)</option>
          <option value="createdAt:desc">Created (Newest)</option>
        </select>

        {hasActiveFilters && (
          <button type="button" className="btn btn-ghost" onClick={onReset}>
            Clear
          </button>
        )}
      </div>
    </section>
  );
}
