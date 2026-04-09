import { useState, useEffect } from 'react';
import { savedJobService } from '../../services/api';
import JobCard from '../../components/JobCard/JobCard';
import Button from '../../components/Button/Button';
import './SavedJobs.css';

const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  const fetchSavedJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await savedJobService.getSavedJobs();
      setSavedJobs(res.data.map((item) => item.job).filter(Boolean));
    } catch (err) {
      setError('Failed to load saved jobs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page saved-jobs-page">
      <div className="container">
        <div className="saved-jobs-header">
          <div>
            <h1 className="section-title">Saved Jobs</h1>
            <p className="section-subtitle">
              Your bookmarked job opportunities
            </p>
          </div>
        </div>

        {error && (
          <div className="dashboard-error">
            <p>{error}</p>
            <Button variant="outline" size="small" onClick={fetchSavedJobs}>
              Retry
            </Button>
          </div>
        )}

        {loading && (
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading saved jobs...</p>
          </div>
        )}

        {!loading && !error && savedJobs.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">⭐</div>
            <h3>No saved jobs yet</h3>
            <p>Start saving jobs you're interested in to view them here.</p>
          </div>
        )}

        {!loading && !error && savedJobs.length > 0 && (
          <>
            <div className="saved-jobs-count">
              <p>
                {savedJobs.length} {savedJobs.length === 1 ? 'job' : 'jobs'} saved
              </p>
            </div>
            <div className="jobs-grid">
              {savedJobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SavedJobs;
