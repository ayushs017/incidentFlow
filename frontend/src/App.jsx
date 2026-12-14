import { useCallback, useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import {
  createIncident,
  deleteIncident,
  fetchIncidents,
  updateIncident,
} from './api/incidentApi';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import IncidentModal from './components/IncidentModal';
import Toast from './components/Toast';
import DashboardPage from './pages/DashboardPage';
import IncidentsPage from './pages/IncidentsPage';
import IncidentDetailPage from './pages/IncidentDetailPage';
import ServicesPage from './pages/ServicesPage';

const DEFAULT_FILTERS = {
  search: '',
  status: 'All',
  severity: 'All',
  service: 'All',
  sortBy: 'dueDate',
  order: 'asc',
};

function getHeaderMeta(pathname) {
  if (pathname === '/') {
    return {
      title: 'Operations Dashboard',
      subtitle: 'Monitor active cloud incidents, SLA deadlines, and resolution metrics.',
    };
  }
  if (pathname === '/services') {
    return {
      title: 'Services Health',
      subtitle: 'Inspect incident volume and critical alerts across platform services.',
    };
  }
  if (pathname.startsWith('/incidents/')) {
    return {
      title: 'Incident Details',
      subtitle: 'Review full telemetry, SLA status, and resolution metadata.',
    };
  }
  return {
    title: 'Incident Directory',
    subtitle: 'Search, filter, sort, and manage all operational incidents.',
  };
}

export default function App() {
  const location = useLocation();
  const [incidents, setIncidents] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingIncident, setEditingIncident] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [toast, setToast] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadIncidents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetchIncidents(filters);
      setIncidents(response.data || []);
      setStats(response.stats || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadIncidents();
  }, [loadIncidents]);

  function handleFilterChange(partial) {
    setFilters((prev) => ({ ...prev, ...partial }));
  }

  function handleFilterReset() {
    setFilters(DEFAULT_FILTERS);
  }

  function handleOpenCreate() {
    setEditingIncident(null);
    setModalOpen(true);
  }

  function handleOpenEdit(incident) {
    setEditingIncident(incident);
    setModalOpen(true);
  }

  async function handleModalSubmit(payload) {
    setSubmitting(true);
    try {
      if (editingIncident?._id) {
        await updateIncident(editingIncident._id, payload);
        showToast('success', 'Incident updated successfully.');
      } else {
        await createIncident(payload);
        showToast('success', 'New incident logged successfully.');
      }
      setModalOpen(false);
      setEditingIncident(null);
      await loadIncidents();
      setRefreshTrigger((n) => n + 1);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(id, newStatus) {
    setBusyId(id);
    try {
      await updateIncident(id, { status: newStatus });
      showToast('success', `Incident status changed to ${newStatus}.`);
      await loadIncidents();
      setRefreshTrigger((n) => n + 1);
    } catch (err) {
      showToast('error', err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(incident) {
    const confirmed = window.confirm(
      `Delete incident "${incident.title}"? This action cannot be undone.`
    );
    if (!confirmed) return false;

    setBusyId(incident._id);
    try {
      await deleteIncident(incident._id);
      showToast('success', 'Incident deleted successfully.');
      await loadIncidents();
      setRefreshTrigger((n) => n + 1);
      return true;
    } catch (err) {
      showToast('error', err.message);
      return false;
    } finally {
      setBusyId(null);
    }
  }

  const headerMeta = getHeaderMeta(location.pathname);

  return (
    <div className="app-shell">
      <Sidebar
        stats={stats}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onCreateClick={handleOpenCreate}
      />

      <div className="app-main">
        <Header
          title={headerMeta.title}
          subtitle={headerMeta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          onCreateClick={handleOpenCreate}
        />

        <main className="app-content">
          <Routes>
            <Route
              path="/"
              element={
                <DashboardPage
                  incidents={incidents}
                  stats={stats}
                  loading={loading}
                  error={error}
                  onRetry={loadIncidents}
                  onCreateClick={handleOpenCreate}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                  busyId={busyId}
                />
              }
            />
            <Route
              path="/incidents"
              element={
                <IncidentsPage
                  incidents={incidents}
                  filters={filters}
                  loading={loading}
                  error={error}
                  onFilterChange={handleFilterChange}
                  onFilterReset={handleFilterReset}
                  onRetry={loadIncidents}
                  onCreateClick={handleOpenCreate}
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                  busyId={busyId}
                />
              }
            />
            <Route
              path="/incidents/:id"
              element={
                <IncidentDetailPage
                  onEdit={handleOpenEdit}
                  onDelete={handleDelete}
                  onStatusChange={handleStatusChange}
                  busyId={busyId}
                  refreshTrigger={refreshTrigger}
                />
              }
            />
            <Route
              path="/services"
              element={
                <ServicesPage
                  stats={stats}
                  loading={loading}
                  onSelectService={(service) =>
                    setFilters((prev) => ({ ...prev, service }))
                  }
                />
              }
            />
          </Routes>
        </main>
      </div>

      <IncidentModal
        isOpen={modalOpen}
        initialIncident={editingIncident}
        onClose={() => {
          if (!submitting) {
            setModalOpen(false);
            setEditingIncident(null);
          }
        }}
        onSubmit={handleModalSubmit}
        submitting={submitting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
