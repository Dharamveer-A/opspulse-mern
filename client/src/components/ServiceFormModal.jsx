import { useState } from 'react';

const INITIAL_FORM = {
  name: '',
  environment: 'production',
  owner: '',
  status: 'operational',
  uptimePct: 99.9,
  latencyMs: 45,
  repoUrl: '',
  description: '',
};

export function ServiceFormModal({ initialService, onClose, onSave }) {
  const [form, setForm] = useState(
    initialService
      ? {
          name: initialService.name || '',
          environment: initialService.environment || 'production',
          owner: initialService.owner || '',
          status: initialService.status || 'operational',
          uptimePct: initialService.uptimePct ?? 99.9,
          latencyMs: initialService.latencyMs ?? 45,
          repoUrl: initialService.repoUrl || '',
          description: initialService.description || '',
        }
      : INITIAL_FORM
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.name.trim().length < 2) {
      setError('Service name must be at least 2 characters.');
      return;
    }
    if (form.owner.trim().length < 2) {
      setError('Owner team is required.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave({
        ...form,
        uptimePct: Number(form.uptimePct),
        latencyMs: Number(form.latencyMs),
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save service');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal">
        <div className="modal-header">
          <h3>{initialService ? 'Edit Service' : 'Register Cloud Service'}</h3>
          <button className="btn btn-sm" onClick={onClose} type="button">
            Close
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form className="form-grid" onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="svc-name">Service Name *</label>
            <input
              id="svc-name"
              name="name"
              className="input"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. Auth Gateway API"
              required
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="svc-env">Environment</label>
              <select
                id="svc-env"
                name="environment"
                className="select"
                value={form.environment}
                onChange={handleChange}
              >
                <option value="production">production</option>
                <option value="staging">staging</option>
                <option value="development">development</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="svc-status">Health Status</label>
              <select
                id="svc-status"
                name="status"
                className="select"
                value={form.status}
                onChange={handleChange}
              >
                <option value="operational">operational</option>
                <option value="degraded">degraded</option>
                <option value="outage">outage</option>
                <option value="maintenance">maintenance</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="svc-owner">Owner Team / Engineer *</label>
            <input
              id="svc-owner"
              name="owner"
              className="input"
              value={form.owner}
              onChange={handleChange}
              placeholder="e.g. Platform Security"
              required
            />
          </div>

          <div className="form-row-2">
            <div className="field">
              <label htmlFor="svc-uptime">Uptime (%)</label>
              <input
                id="svc-uptime"
                name="uptimePct"
                type="number"
                step="0.01"
                min="0"
                max="100"
                className="input"
                value={form.uptimePct}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="svc-latency">Latency (ms)</label>
              <input
                id="svc-latency"
                name="latencyMs"
                type="number"
                min="0"
                className="input"
                value={form.latencyMs}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="svc-repo">GitHub Repository URL</label>
            <input
              id="svc-repo"
              name="repoUrl"
              className="input"
              value={form.repoUrl}
              onChange={handleChange}
              placeholder="https://github.com/org/repo"
            />
          </div>

          <div className="field">
            <label htmlFor="svc-desc">Description</label>
            <textarea
              id="svc-desc"
              name="description"
              rows="2"
              className="textarea"
              value={form.description}
              onChange={handleChange}
              placeholder="Brief summary of responsibilities..."
            />
          </div>

          <div className="actions" style={{ justifyContent: 'flex-end', marginTop: 6 }}>
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : initialService ? 'Update Service' : 'Create Service'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
