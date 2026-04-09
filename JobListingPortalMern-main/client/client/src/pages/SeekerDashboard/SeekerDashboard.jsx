import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiBell, FiStar } from 'react-icons/fi';
import { applicationService, analyticsService } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { APPLICATION_STATUS, ROUTES } from '../../constants';
import ApplicationCard from '../../components/ApplicationCard/ApplicationCard';
import Button from '../../components/Button/Button';
import './SeekerDashboard.css';

const SeekerDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchApplications();
    fetchAnalytics();
  }, []);

  useEffect(() => {
    const onFocus = () => fetchAnalytics();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoadingAnalytics(true);
      const res = await analyticsService.getProfileAnalytics();
      setAnalytics(res.data);
    } catch (err) {
      // Silently fail - analytics are optional
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await applicationService.getMyApplications();
      setApplications(res.data);
    } catch (err) {
      setError('Failed to load your applications.');
    } finally {
      setLoading(false);
    }
  };

  const filteredApplications = statusFilter
    ? applications.filter((app) => app.status === statusFilter)
    : applications;

  const getStatusCounts = () => ({
    all: applications.length,
    applied: applications.filter((app) => app.status === APPLICATION_STATUS.APPLIED).length,
    accepted: applications.filter((app) => app.status === APPLICATION_STATUS.ACCEPTED).length,
    rejected: applications.filter((app) => app.status === APPLICATION_STATUS.REJECTED).length,
  });

  const counts = getStatusCounts();

  const handleNavigate = (path) => {
    navigate(path);
    // Smooth scroll to top to mimic footer link behavior
    try {
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 0);
    } catch {}
  };

  return (
    <div className="page seeker-dashboard">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <h1 className="section-title">My Applications</h1>
            <p className="section-subtitle">Track the status of your job applications</p>
          </div>
        </div>

        {error && (
          <div className="dashboard-error">
            <p>{error}</p>
            <Button variant="outline" size="small" onClick={fetchApplications}>Retry</Button>
          </div>
        )}

        <div className="dashboard-columns">
          <div className="dashboard-left">
            {analytics && (
              <div className="dashboard-section analytics-block">
                <h2 className="dashboard-section-title">Profile at a Glance</h2>
                <div className="dashboard-stats dashboard-stats-compact">
                  <div className="stat-card">
                    <span className="stat-value">{analytics.profileViews || 0}</span>
                    <span className="stat-label">Profile Views</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{analytics.successRate || 0}%</span>
                    <span className="stat-label">Success Rate</span>
                  </div>
                </div>
              </div>
            )}

            {!loading && !error && (
              <div className="dashboard-section">
                <h2 className="dashboard-section-title">Application Overview</h2>
                <div className="dashboard-stats">
                  <div className="stat-card" onClick={() => setStatusFilter('')}>
                    <span className="stat-value">{counts.all}</span>
                    <span className="stat-label">Total Applications</span>
                  </div>
                  <div className="stat-card stat-card-applied" onClick={() => setStatusFilter(APPLICATION_STATUS.APPLIED)}>
                    <span className="stat-value">{counts.applied}</span>
                    <span className="stat-label">Applied</span>
                  </div>
                  <div className="stat-card stat-card-accepted" onClick={() => setStatusFilter(APPLICATION_STATUS.ACCEPTED)}>
                    <span className="stat-value">{counts.accepted}</span>
                    <span className="stat-label">Accepted</span>
                  </div>
                  <div className="stat-card stat-card-rejected" onClick={() => setStatusFilter(APPLICATION_STATUS.REJECTED)}>
                    <span className="stat-value">{counts.rejected}</span>
                    <span className="stat-label">Rejected</span>
                  </div>
                </div>
              </div>
            )}

            <div className="dashboard-section">
              <h2 className="dashboard-section-title">Quick Actions</h2>
              <div className="quick-actions">
                <button className="quick-action-btn" onClick={() => handleNavigate(ROUTES.PROFILE)}>
                  <FiUser /> Update Profile
                </button>
                <button className="quick-action-btn" onClick={() => handleNavigate(ROUTES.JOB_ALERTS)}>
                  <FiBell /> Job Alerts
                </button>
                <button className="quick-action-btn" onClick={() => handleNavigate(ROUTES.JOBS)}>
                  <FiStar /> Recommended Jobs
                </button>
              </div>
            </div>
          </div>

          <div className="dashboard-right">
            {!loading && !error && applications.length > 0 && (
              <div className="applications-filter">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All Applications</option>
                  <option value={APPLICATION_STATUS.APPLIED}>Applied</option>
                  <option value={APPLICATION_STATUS.ACCEPTED}>Accepted</option>
                  <option value={APPLICATION_STATUS.REJECTED}>Rejected</option>
                </select>
                {statusFilter && (
                  <Button variant="outline" size="small" onClick={() => setStatusFilter('')}>
                    Clear Filter
                  </Button>
                )}
              </div>
            )}

            {loading && (
              <div className="loading-container">
                <div className="spinner" />
                <p>Loading your applications...</p>
              </div>
            )}

            {!loading && !error && applications.length === 0 && (
              <div className="empty-state">
                <div className="empty-state-icon">📝</div>
                <h3>No applications yet</h3>
                <p>Start applying to jobs to see your applications here.</p>
              </div>
            )}

            {!loading && !error && filteredApplications.length === 0 && applications.length > 0 && (
              <div className="empty-state">
                <p>No applications found with the selected filter.</p>
                <Button variant="outline" size="small" onClick={() => setStatusFilter('')}>
                  Clear Filter
                </Button>
              </div>
            )}

            {!loading && !error && filteredApplications.length > 0 && (
              <div className="applications-list">
                <h2 className="applications-list-title">
                  {statusFilter ? `Filtered Applications (${filteredApplications.length})` : 'All Applications'}
                </h2>
                <div className="applications-grid">
                  {filteredApplications.map((application) => (
                    <ApplicationCard key={application._id} application={application} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeekerDashboard;
