import { useState } from 'react';

export function IncidentDetailDrawer({ incident, onClose, onUpdate, onAddNote, onDelete }) {
  const [status, setStatus] = useState(incident.status);
  const [severity, setSeverity] = useState(incident.severity);
  const [assignee, setAssignee] = useState(incident.assignee || '');
  const [resolutionNotes, setResolutionNotes] = useState(incident.resolutionNotes || '');
  const [noteText, setNoteText] = useState('');
  const [actor, setActor] = useState(incident.assignee || 'Engineer');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await onUpdate(incident._id, {
        status,
        severity,
        assignee: assignee.trim() || 'Unassigned',
        resolutionNotes,
      });
    } catch (err) {
      setError(err.message || 'Failed to update incident');
    } finally {
      setBusy(false);
    }
  };

  const handlePostNote = async (e) => {
    e.preventDefault();
    if (noteText.trim().length < 2) {
      setError('Note must be at least 2 characters.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await onAddNote(incident._id, {
        note: noteText.trim(),
        actor: actor.trim() || 'Engineer',
      });
      setNoteText('');
    } catch (err) {
      setError(err.message || 'Failed to add timeline note');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal" style={{ maxWidth: 660 }}>
        <div className="modal-header">
          <div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
              <span className={`badge badge-${incident.severity}`}>{incident.severity}</span>
              <span className={`badge badge-${incident.status}`}>{incident.status}</span>
              <span className="service-meta">{incident.service?.name || 'Unknown Service'}</span>
            </div>
            <h3>{incident.title}</h3>
          </div>
          <button className="btn btn-sm" onClick={onClose} type="button">
            Close
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <p style={{ marginTop: 0, color: '#cbd5e1', fontSize: '0.9rem' }}>
          {incident.description}
        </p>

        <form className="form-grid" onSubmit={handleSaveChanges}>
          <div className="form-row-2">
            <div className="field">
              <label htmlFor="edit-status">Status</label>
              <select
                id="edit-status"
                className="select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="open">open</option>
                <option value="investigating">investigating</option>
                <option value="mitigated">mitigated</option>
                <option value="resolved">resolved</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="edit-severity">Severity</label>
              <select
                id="edit-severity"
                className="select"
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
              >
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
                <option value="P4">P4</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="edit-assignee">Assignee</label>
            <input
              id="edit-assignee"
              className="input"
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="edit-res">Resolution / Postmortem Notes</label>
            <textarea
              id="edit-res"
              rows="2"
              className="textarea"
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              placeholder="Root cause, mitigation, or follow-up action..."
            />
          </div>

          <div className="actions" style={{ justifyContent: 'space-between' }}>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              disabled={busy}
              onClick={() => onDelete(incident._id)}
            >
              Delete Incident
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
              {busy ? 'Saving...' : 'Save Status & Details'}
            </button>
          </div>
        </form>

        <hr style={{ border: 0, borderTop: '1px solid var(--border)', margin: '18px 0' }} />

        <h4 style={{ margin: '0 0 8px' }}>Incident Timeline</h4>
        <form onSubmit={handlePostNote} className="form-grid" style={{ marginBottom: 10 }}>
          <div className="form-row-2">
            <input
              className="input"
              value={actor}
              onChange={(e) => setActor(e.target.value)}
              placeholder="Engineer name"
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                style={{ flex: 1 }}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add investigation update..."
              />
              <button type="submit" className="btn btn-sm" disabled={busy}>
                Post
              </button>
            </div>
          </div>
        </form>

        <ul className="timeline-list">
          {(incident.timeline || [])
            .slice()
            .reverse()
            .map((entry, idx) => (
              <li key={idx} className="timeline-item">
                <div className="timeline-meta">
                  <strong>{entry.actor}</strong> · {entry.action} ·{' '}
                  {new Date(entry.createdAt).toLocaleString()}
                </div>
                <div>{entry.note}</div>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
