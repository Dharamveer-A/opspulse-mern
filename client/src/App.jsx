import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client.js';
import { KpiBar } from './components/KpiBar.jsx';
import { ServicesPanel } from './components/ServicesPanel.jsx';
import { IncidentsPanel } from './components/IncidentsPanel.jsx';
import { ServiceFormModal } from './components/ServiceFormModal.jsx';
import { IncidentFormModal } from './components/IncidentFormModal.jsx';
import { IncidentDetailDrawer } from './components/IncidentDetailDrawer.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('incidents');
  const [summary, setSummary] = useState(null);
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [serviceFilters, setServiceFilters] = useState({
    search: '',
    environment: '',
    status: '',
  });
  const [incidentFilters, setIncidentFilters] = useState({
    search: '',
    status: '',
    severity: '',
    service: '',
  });

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [incidentModalOpen, setIncidentModalOpen] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);

  const loadAll = useCallback(async () => {
    setError('');
    try {
      const [sumRes, svcRes, incRes] = await Promise.all([
        api.getDashboardSummary(),
        api.listServices(serviceFilters),
        api.listIncidents(incidentFilters),
      ]);
      setSummary(sumRes.data);
      setServices(svcRes.data);
      setIncidents(incRes.data);
    } catch (err) {
      setError(err.message || 'Unable to reach OpsPulse API');
    } finally {
      setLoading(false);
    }
  }, [serviceFilters, incidentFilters]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const showNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 3500);
  };

  const handleSaveService = async (payload) => {
    if (editingService) {
      await api.updateService(editingService._id, payload);
      showNotice(`Updated service "${payload.name}"`);
    } else {
      await api.createService(payload);
      showNotice(`Registered service "${payload.name}"`);
    }
    setEditingService(null);
    await loadAll();
  };

  const handleQuickStatusChange = async (serviceId, nextStatus) => {
    try {
      await api.updateService(serviceId, { status: nextStatus });
      showNotice(`Service status set to ${nextStatus}`);
      await loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteService = async (svc) => {
    try {
      await api.deleteService(svc._id, false);
      showNotice(`Deleted service "${svc.name}"`);
      await loadAll();
    } catch (err) {
      if (err.message.includes('linked incident')) {
        const confirmForce = window.confirm(
          `${err.message}\n\nDelete "${svc.name}" AND all of its linked incidents?`
        );
        if (confirmForce) {
          await api.deleteService(svc._id, true);
          showNotice(`Deleted service "${svc.name}" and linked incidents`);
          await loadAll();
        }
      } else {
        setError(err.message);
      }
    }
  };

  const handleCreateIncident = async (payload) => {
    await api.createIncident(payload);
    showNotice('Incident created');
    await loadAll();
  };

  const handleUpdateIncident = async (id, payload) => {
    const res = await api.updateIncident(id, payload);
    setSelectedIncident(res.data);
    showNotice('Incident updated');
    await loadAll();
  };

  const handleAddIncidentNote = async (id, payload) => {
    const res = await api.addIncidentNote(id, payload);
    setSelectedIncident(res.data);
    showNotice('Timeline note added');
    await loadAll();
  };

  const handleDeleteIncident = async (id) => {
    if (!window.confirm('Delete this incident permanently?')) return;
    await api.deleteIncident(id);
    setSelectedIncident(null);
    showNotice('Incident deleted');
    await loadAll();
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">OP</div>
          <div>
            <h1>OpsPulse</h1>
            <p>Cloud Service Health & Incident Command Center</p>
          </div>
        </div>

        <div className="actions">
          <button
            className="btn"
            onClick={() => {
              setEditingService(null);
              setServiceModalOpen(true);
            }}
          >
            + Register Service
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setIncidentModalOpen(true)}
            disabled={services.length === 0}
          >
            + Report Incident
          </button>
        </div>
      </header>

      {error && (
        <div className="alert alert-error">
          <span>{error}</span>
          <button className="btn btn-sm" onClick={() => setError('')}>
            Dismiss
          </button>
        </div>
      )}

      {notice && (
        <div className="alert alert-success">
          <span>{notice}</span>
        </div>
      )}

      <KpiBar summary={summary} />

      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'incidents'}
          className={`tab-btn ${activeTab === 'incidents' ? 'active' : ''}`}
          onClick={() => setActiveTab('incidents')}
        >
          Incidents ({incidents.length})
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'services'}
          className={`tab-btn ${activeTab === 'services' ? 'active' : ''}`}
          onClick={() => setActiveTab('services')}
        >
          Services ({services.length})
        </button>
      </div>

      {loading ? (
        <div className="panel empty-state">Loading OpsPulse telemetry...</div>
      ) : activeTab === 'incidents' ? (
        <IncidentsPanel
          incidents={incidents}
          services={services}
          filters={incidentFilters}
          onFilterChange={setIncidentFilters}
          onSelectIncident={setSelectedIncident}
        />
      ) : (
        <ServicesPanel
          services={services}
          filters={serviceFilters}
          onFilterChange={setServiceFilters}
          onEdit={(svc) => {
            setEditingService(svc);
            setServiceModalOpen(true);
          }}
          onDelete={handleDeleteService}
          onQuickStatusChange={handleQuickStatusChange}
        />
      )}

      {serviceModalOpen && (
        <ServiceFormModal
          initialService={editingService}
          onClose={() => {
            setServiceModalOpen(false);
            setEditingService(null);
          }}
          onSave={handleSaveService}
        />
      )}

      {incidentModalOpen && (
        <IncidentFormModal
          services={services}
          onClose={() => setIncidentModalOpen(false)}
          onCreate={handleCreateIncident}
        />
      )}

      {selectedIncident && (
        <IncidentDetailDrawer
          incident={selectedIncident}
          onClose={() => setSelectedIncident(null)}
          onUpdate={handleUpdateIncident}
          onAddNote={handleAddIncidentNote}
          onDelete={handleDeleteIncident}
        />
      )}
    </div>
  );
}
