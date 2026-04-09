import { useState, useEffect } from 'react';
import { jobService, analyticsService } from '../../services/api';
import Button from '../../components/Button/Button';
import Modal from '../../components/Modal/Modal';
import JobForm from '../../components/JobForm/JobForm';
import ApplicantsModal from '../../components/ApplicantsModal/ApplicantsModal';
import './EmployerDashboard.css';

const EmployerDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [applicantsModalOpen, setApplicantsModalOpen] = useState(false);

  const [selectedJob, setSelectedJob] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [jobStatsMap, setJobStatsMap] = useState({});
  const [jobAnalytics, setJobAnalytics] = useState(null);
  const [pinnedJobIds, setPinnedJobIds] = useState(() => {
    try {
      const raw = localStorage.getItem('pinnedJobs');
      return raw ? JSON.parse(raw) : [];
    } catch { return []; }
  });

  useEffect(() => {
    fetchJobs();
    fetchJobAnalytics();
  }, []);

  const fetchJobAnalytics = async () => {
    try {
      const res = await analyticsService.getJobAnalytics();
      setJobAnalytics(res.data || null);
      const map = {};
      (res.data?.jobStats || []).forEach((js) => {
        map[js.jobId] = js;
      });
      setJobStatsMap(map);
    } catch {
      // optional analytics, ignore errors
    }
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await jobService.getMyJobs();
      setJobs(res.data);
    } catch (err) {
      setError('Failed to load your jobs.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = async (data) => {
    try {
      setFormLoading(true);
      setFormError('');
      await jobService.create(data);
      setCreateModalOpen(false);
      fetchJobs();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create job.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdateJob = async (data) => {
    if (!selectedJob) return;
    try {
      setFormLoading(true);
      setFormError('');
      await jobService.update(selectedJob._id, data);
      setEditModalOpen(false);
      setSelectedJob(null);
      fetchJobs();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to update job.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteJob = async (id) => {
    try {
      await jobService.delete(id);
      setDeleteConfirm(null);
      fetchJobs();
    } catch (err) {
      setError('Failed to delete job.');
    }
  };

  const openEdit = (job) => {
    setSelectedJob(job);
    setEditModalOpen(true);
  };

  const openApplicants = (job) => {
    setSelectedJob(job);
    setApplicantsModalOpen(true);
  };

  const togglePin = (id) => {
    setPinnedJobIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem('pinnedJobs', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const displayedJobs = [...jobs].sort((a, b) => {
    const aPinned = pinnedJobIds.includes(a._id);
    const bPinned = pinnedJobIds.includes(b._id);
    if (aPinned && !bPinned) return -1;
    if (!aPinned && bPinned) return 1;
    return 0;
  });

  return (
    <div className="page employer-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1 className="section-title">Employer Dashboard</h1>
            <p className="section-subtitle">
              Manage your job postings and view applicants
            </p>
          </div>
          <Button onClick={() => setCreateModalOpen(true)}>Create Job</Button>
        </div>

        {error && (
          <div className="dashboard-error">
            <p>{error}</p>
            <Button variant="outline" size="small" onClick={fetchJobs}>
              Retry
            </Button>
          </div>
        )}

        {/* Columns */}
        {!loading && !error && (
          <div className="dashboard-columns">
            <div className="dashboard-left">
              <div className="dashboard-stats">
                <div className="stat-card">
                  <span className="stat-value">{jobs.length}</span>
                  <span className="stat-label">Total Jobs</span>
                </div>
                {jobAnalytics && (
                  <>
                    <div className="stat-card">
                      <span className="stat-value">{jobAnalytics.totalApplications}</span>
                      <span className="stat-label">Total Applications</span>
                    </div>
                    <div className="stat-card">
                      <span className="stat-value">{jobAnalytics.totalViews}</span>
                      <span className="stat-label">Total Views</span>
                    </div>
                  </>
                )}
              </div>
              <div className="quick-actions">
                <Button onClick={() => setCreateModalOpen(true)} className="quick-action-btn">Create Job</Button>
              </div>
            </div>
            <div className="dashboard-right">
              {/* Jobs list */}
              {jobs.length > 0 && (
                <div className="dashboard-jobs">
                  <h2 className="jobs-list-title">Your Job Postings</h2>
                  <div className="jobs-grid">
                    {displayedJobs.map((job) => (
                      <div key={job._id} className={`employer-job-card ${pinnedJobIds.includes(job._id) ? 'is-pinned' : ''}`}>
                        <div className="employer-job-main">
                          <div>
                            <h3 className="employer-job-title">{job.title}</h3>
                            <p className="employer-job-meta">
                              {job.location} · {job.jobType}
                              {job.experienceLevel && ` · ${job.experienceLevel}`}
                              {job.salaryRange && ` · ${job.salaryRange}`}
                            </p>
                          </div>
                          <div className="job-badges">
                            <span className="job-type-badge">{job.jobType}</span>
                            <span className="job-applicants-chip">{jobStatsMap[job._id]?.applications || 0} Applicants</span>
                          </div>
                        </div>
                        <div className="employer-job-actions">
                          <Button
                            variant="outline"
                            size="small"
                            onClick={() => openApplicants(job)}
                          >
                            View Applicants
                          </Button>
                          <Button
                            variant="outline"
                            size="small"
                            onClick={() => openEdit(job)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="secondary"
                            size="small"
                            onClick={() => togglePin(job._id)}
                          >
                            {pinnedJobIds.includes(job._id) ? 'Unpin' : 'Pin'}
                          </Button>
                          {deleteConfirm === job._id ? (
                            <div className="delete-confirm">
                              <span>Delete?</span>
                              <Button
                                variant="danger"
                                size="small"
                                onClick={() => handleDeleteJob(job._id)}
                              >
                                Yes
                              </Button>
                              <Button
                                variant="outline"
                                size="small"
                                onClick={() => setDeleteConfirm(null)}
                              >
                                No
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="danger"
                              size="small"
                              onClick={() => setDeleteConfirm(job._id)}
                            >
                              Delete
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading your jobs...</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && jobs.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No jobs yet</h3>
            <p>Create your first job posting to start receiving applications.</p>
            <Button onClick={() => setCreateModalOpen(true)} className="mt-4">
              Create Job
            </Button>
          </div>
        )}

      </div>

      {/* Create Job Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          setFormError('');
        }}
        title="Create Job"
      >
        {formError && (
          <div className="error-message mb-4">
            {formError}
          </div>
        )}
        <JobForm
          onSubmit={handleCreateJob}
          onCancel={() => {
            setCreateModalOpen(false);
            setFormError('');
          }}
          loading={formLoading}
        />
      </Modal>

      {/* Edit Job Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedJob(null);
          setFormError('');
        }}
        title="Edit Job"
      >
        {formError && (
          <div className="error-message mb-4">
            {formError}
          </div>
        )}
        {selectedJob && (
          <JobForm
            job={selectedJob}
            onSubmit={handleUpdateJob}
            onCancel={() => {
              setEditModalOpen(false);
              setSelectedJob(null);
              setFormError('');
            }}
            loading={formLoading}
          />
        )}
      </Modal>

      {/* Applicants Modal */}
      <ApplicantsModal
        isOpen={applicantsModalOpen}
        onClose={() => {
          setApplicantsModalOpen(false);
          setSelectedJob(null);
        }}
        job={selectedJob}
      />
    </div>
  );
};

export default EmployerDashboard;
