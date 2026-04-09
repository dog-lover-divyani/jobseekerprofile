import { useState, useEffect } from 'react';
import { jobAlertService } from '../../services/api';
import Modal from '../../components/Modal/Modal';
import Button from '../../components/Button/Button';
import Input from '../../components/Input/Input';
import JobCard from '../../components/JobCard/JobCard';
import './JobAlerts.css';

const JobAlerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    keyword: '',
    location: '',
    jobType: '',
    experienceLevel: '',
    salaryMin: '',
    salaryMax: '',
    isActive: true,
  });
  const [submitting, setSubmitting] = useState(false);
  const [matchesOpen, setMatchesOpen] = useState(false);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await jobAlertService.getAll();
      setAlerts(res.data);
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) setError('Please log in to view your job alerts.');
      else if (status === 403) setError('Job alerts are available for job seekers only.');
      else setError('Failed to load job alerts.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () => {
    setFormData({
      name: '',
      keyword: '',
      location: '',
      jobType: '',
      experienceLevel: '',
      salaryMin: '',
      salaryMax: '',
      isActive: true,
    });
    setSelectedAlert(null);
    setCreateModalOpen(true);
  };

  const handleEdit = (alert) => {
    setSelectedAlert(alert);
    setFormData({
      name: alert.name || '',
      keyword: alert.keyword || '',
      location: alert.location || '',
      jobType: alert.jobType || '',
      experienceLevel: alert.experienceLevel || '',
      salaryMin: alert.salaryMin || '',
      salaryMax: alert.salaryMax || '',
      isActive: alert.isActive !== undefined ? alert.isActive : true,
    });
    setEditModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const data = {
        ...formData,
        salaryMin: formData.salaryMin ? parseInt(formData.salaryMin) : undefined,
        salaryMax: formData.salaryMax ? parseInt(formData.salaryMax) : undefined,
      };

      if (selectedAlert) {
        await jobAlertService.update(selectedAlert._id, data);
      } else {
        await jobAlertService.create(data);
      }

      setCreateModalOpen(false);
      setEditModalOpen(false);
      setSelectedAlert(null);
      fetchAlerts();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save alert.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this alert?')) return;

    try {
      await jobAlertService.delete(id);
      fetchAlerts();
    } catch (err) {
      setError('Failed to delete alert.');
    }
  };

  const handleToggleActive = async (alert) => {
    try {
      await jobAlertService.update(alert._id, { isActive: !alert.isActive });
      setAlerts((prev) => prev.map((a) => a._id === alert._id ? { ...a, isActive: !a.isActive } : a));
    } catch (err) {
      setError('Failed to update alert.');
    }
  };

  const handlePreviewMatches = async (alert) => {
    try {
      setMatchesLoading(true);
      setMatches([]);
      setMatchesOpen(true);
      const res = await jobAlertService.getMatches(alert._id);
      setMatches(res.data || []);
    } catch (err) {
      setError('Failed to load matches for this alert.');
      setMatchesOpen(false);
    } finally {
      setMatchesLoading(false);
    }
  };

  return (
    <div className="page job-alerts-page">
      <div className="container">
        <div className="alerts-header">
          <div>
            <h1 className="section-title">Job Alerts</h1>
            <p className="section-subtitle">
              Get notified when new jobs match your criteria
            </p>
          </div>
          <Button onClick={handleCreate}>Create Alert</Button>
        </div>

        {error && (
          <div className="alerts-error">
            <p>{error}</p>
            <Button variant="outline" size="small" onClick={() => setError('')}>
              Dismiss
            </Button>
          </div>
        )}

        {loading && (
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading alerts...</p>
          </div>
        )}

        {!loading && alerts.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🔔</div>
            <h3>No job alerts yet</h3>
            <p>Create your first job alert to get notified about new opportunities.</p>
            <Button onClick={handleCreate} className="mt-4">
              Create Alert
            </Button>
          </div>
        )}

        {!loading && alerts.length > 0 && (
          <div className="alerts-grid">
            {alerts.map((alert) => (
              <div key={alert._id} className="alert-card">
                <div className="alert-header">
                  <div>
                    <h3>{alert.name}</h3>
                    <span className={`alert-status ${alert.isActive ? 'active' : 'inactive'}`}>
                      {alert.isActive ? '🟢 Active' : '⚫ Inactive'}
                    </span>
                  </div>
                  <div className="alert-actions">
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handleToggleActive(alert)}
                    >
                      {alert.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handlePreviewMatches(alert)}
                    >
                      Preview Matches
                    </Button>
                    <Button
                      variant="outline"
                      size="small"
                      onClick={() => handleEdit(alert)}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="small"
                      onClick={() => handleDelete(alert._id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
                <div className="alert-criteria">
                  {alert.keyword && (
                    <div className="criteria-item">
                      <strong>Keyword:</strong> {alert.keyword}
                    </div>
                  )}
                  {alert.location && (
                    <div className="criteria-item">
                      <strong>Location:</strong> {alert.location}
                    </div>
                  )}
                  {alert.jobType && (
                    <div className="criteria-item">
                      <strong>Job Type:</strong> {alert.jobType}
                    </div>
                  )}
                  {alert.experienceLevel && (
                    <div className="criteria-item">
                      <strong>Experience:</strong> {alert.experienceLevel}
                    </div>
                  )}
                  {(alert.salaryMin || alert.salaryMax) && (
                    <div className="criteria-item">
                      <strong>Salary:</strong> ${alert.salaryMin || '0'} - ${alert.salaryMax || '∞'}
                    </div>
                  )}
                </div>
                <div className="alert-footer">
                  <span className="alert-date">
                    Created {new Date(alert.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create/Edit Modal */}
        <Modal
          isOpen={createModalOpen || editModalOpen}
          onClose={() => {
            setCreateModalOpen(false);
            setEditModalOpen(false);
            setSelectedAlert(null);
          }}
          title={selectedAlert ? 'Edit Job Alert' : 'Create Job Alert'}
        >
          <form onSubmit={handleSubmit}>
            <Input
              label="Alert Name *"
              name="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Keyword"
              name="keyword"
              value={formData.keyword}
              onChange={(e) => setFormData({ ...formData, keyword: e.target.value })}
              placeholder="e.g., Software Engineer"
            />
            <Input
              label="Location"
              name="location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., New York"
            />
            <div className="form-row">
              <div className="form-group">
                <label>Job Type</label>
                <select
                  value={formData.jobType}
                  onChange={(e) => setFormData({ ...formData, jobType: e.target.value })}
                  className="filter-select"
                >
                  <option value="">All Types</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Internship">Internship</option>
                  <option value="Remote">Remote</option>
                </select>
              </div>
              <div className="form-group">
                <label>Experience Level</label>
                <select
                  value={formData.experienceLevel}
                  onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                  className="filter-select"
                >
                  <option value="">All Levels</option>
                  <option value="Entry">Entry Level</option>
                  <option value="Mid">Mid Level</option>
                  <option value="Senior">Senior Level</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <Input
                label="Min Salary ($)"
                type="number"
                name="salaryMin"
                value={formData.salaryMin}
                onChange={(e) => setFormData({ ...formData, salaryMin: e.target.value })}
                placeholder="0"
              />
              <Input
                label="Max Salary ($)"
                type="number"
                name="salaryMax"
                value={formData.salaryMax}
                onChange={(e) => setFormData({ ...formData, salaryMax: e.target.value })}
                placeholder="100000"
              />
            </div>
            <div className="form-actions">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setCreateModalOpen(false);
                  setEditModalOpen(false);
                  setSelectedAlert(null);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={submitting}>
                {selectedAlert ? 'Update' : 'Create'} Alert
              </Button>
            </div>
          </form>
        </Modal>

        {/* Matches Modal */}
        <Modal
          isOpen={matchesOpen}
          onClose={() => { setMatchesOpen(false); setMatches([]); }}
          title="Matching Jobs"
        >
          {matchesLoading && (
            <div className="loading-container"><div className="spinner" /><p>Loading matches…</p></div>
          )}
          {!matchesLoading && matches.length === 0 && (
            <div className="empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3>No matches found</h3>
              <p>Try broadening your alert criteria.</p>
            </div>
          )}
          {!matchesLoading && matches.length > 0 && (
            <div className="jobs-grid">
              {matches.slice(0, 6).map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}
        </Modal>
      </div>
    </div>
  );
};

export default JobAlerts;
