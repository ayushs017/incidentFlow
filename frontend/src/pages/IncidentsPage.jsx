import FilterBar from '../components/FilterBar';
import IncidentCard from '../components/IncidentCard';
import EmptyState from '../components/EmptyState';

export default function IncidentsPage({
  incidents,
  filters,
  loading,
  error,
  onFilterChange,
  onFilterReset,
  onRetry,
  onCreateClick,
  onEdit,
  onDelete,
  onStatusChange,
  busyId,
}) {
  const hasFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.severity !== 'All' ||
    filters.service !== 'All';

  return (
    <div className="page-stack">
      <FilterBar filters={filters} onChange={onFilterChange} onReset={onFilterReset} />

      <section className="panel">
        <div className="panel-header">
          <div>
            <h2 className="panel-title">Incident Directory</h2>
            <p className="panel-subtitle">
              Showing {incidents.length} {incidents.length === 1 ? 'incident' : 'incidents'}
            </p>
          </div>
        </div>

        {loading && <div className="loading-box">Loading incidents...</div>}

        {!loading && error && (
          <div className="error-banner">
            <span>{error}</span>
            <button type="button" className="btn btn-secondary btn-sm" onClick={onRetry}>
              Retry
            </button>
          </div>
        )}

        {!loading && !error && incidents.length === 0 && (
          <EmptyState
            title={hasFilters ? 'No matching incidents' : 'No incidents logged yet'}
            message={
              hasFilters
                ? 'Try adjusting your search keywords or clearing active filters.'
                : 'Log a cloud service incident to begin tracking SLAs and resolution progress.'
            }
            actionLabel={hasFilters ? 'Reset Filters' : 'Log New Incident'}
            onAction={hasFilters ? onFilterReset : onCreateClick}
          />
        )}

        {!loading && !error && incidents.length > 0 && (
          <div className="incident-list">
            {incidents.map((incident) => (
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
