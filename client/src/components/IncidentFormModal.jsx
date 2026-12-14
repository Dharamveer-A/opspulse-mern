import { useState } from 'react';

export function IncidentFormModal({ services, onClose, onCreate }) {
  const [form, setForm] = useState({
    title: '',
    description: '',
    service: services[0]?._id || '',
    severity: 'P2',
    status: 'open',
    assignee: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.service) {
      setError('Please register a service before creating an incident.');
      return;
    }
    if (form.title.trim().length < 3) {
      setError('Incident title must be at least 3 characters.');
      return;
    }
    if (form.description.trim().length < 5) {
      setError('Description must be at least 5 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreate({
        ...form,
        assignee: form.assignee.trim() || 'Unassigned',
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to create incident');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h3>Report New Incident</h3>
          <button className="btn btn-sm" onClick={onClose} type="button">
            Close
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="inc-title">Incident Title *</label>
            <input
              id="inc-title"
              name="title"
              className="input"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. 502 error spike on /api/checkout"
              required
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="inc-service">Affected Service *</label>
              <select
                id="inc-service"
                name="service"
                className="select"
                value={form.service}
                onChange={handleChange}
                required
              >
                {services.length === 0 ? (
                  <option value="">No services registered</option>
                ) : (
                  services.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} ({s.environment})
                    </option>
                  ))
                )}
              </select>
            </div>
            <div className="field">
              <label htmlFor="inc-severity">Severity</label>
              <select
                id="inc-severity"
                name="severity"
                className="select"
                value={form.severity}
                onChange={handleChange}
              >
                <option value="P1">P1 — Critical Outage</option>
                <option value="P2">P2 — Major Degradation</option>
                <option value="P3">P3 — Minor Impact</option>
                <option value="P4">P4 — Low / Maintenance</option>
              </select>
            </div>
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="inc-status">Initial Status</label>
              <select
                id="inc-status"
                name="status"
                className="select"
                value={form.status}
                onChange={handleChange}
              >
                <option value="open">open</option>
                <option value="investigating">investigating</option>
                <option value="mitigated">mitigated</option>
                <option value="resolved">resolved</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="inc-assignee">Assignee</label>
              <input
                id="inc-assignee"
                name="assignee"
                className="input"
                value={form.assignee}
                onChange={handleChange}
                placeholder="e.g. Dharamveer"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="inc-desc">Impact & Description *</label>
            <textarea
              id="inc-desc"
              name="description"
              rows="3"
              className="textarea"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe symptoms, error rates, and affected users..."
              required
            />
          </div>

          <div className="actions" style={{ justifyContent: 'flex-end', marginTop: 6 }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || services.length === 0}
            >
              {submitting ? 'Submitting...' : 'Create Incident'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
