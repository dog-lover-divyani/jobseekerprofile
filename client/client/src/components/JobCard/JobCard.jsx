import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/helpers';
import { ROUTES, USER_ROLES } from '../../constants';
import { AuthContext } from '../../context/AuthContext';
import { savedJobService, jobService } from '../../services/api';
import Card from '../Card/Card';
import Button from '../Button/Button';
import './JobCard.css';
import { IoLocation } from "react-icons/io5";
import { GiMoneyStack } from "react-icons/gi";
import { SlCalender } from "react-icons/sl";
import { SiLevelsdotfyi } from "react-icons/si";

const JobCard = ({ job, onInteraction = () => {} }) => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [quickApplying, setQuickApplying] = useState(false);
  const jobDetailPath = ROUTES.JOB_DETAILS.replace(':id', job._id);

  useEffect(() => {
    if (isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER) {
      checkSavedStatus();
    }
  }, [isAuthenticated, user, job._id]);

  const checkSavedStatus = async () => {
    try {
      const res = await savedJobService.checkSaved(job._id);
      setIsSaved(res.data.isSaved);
    } catch (err) {
      // Silently fail
    }
  };

  const handleSaveToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || user?.role !== USER_ROLES.JOB_SEEKER) return;

    try {
      setSaving(true);
      if (isSaved) {
        await savedJobService.unsaveJob(job._id);
        setIsSaved(false);
      } else {
        await savedJobService.saveJob(job._id);
        setIsSaved(true);
      }
      // Notify parent to refresh recommendations
      try { onInteraction(); } catch {}
    } catch (err) {
      console.error('Failed to toggle save:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickApply = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || user?.role !== USER_ROLES.JOB_SEEKER) {
      navigate(ROUTES.LOGIN);
      return;
    }

    try {
      setQuickApplying(true);
      await jobService.quickApply(job._id);
      alert('Application submitted successfully!');
      // Notify parent to refresh recommendations
      try { onInteraction(); } catch {}
    } catch (err) {
      if (err.response?.status === 400) {
        alert(err.response.data.message || 'You have already applied for this job');
      } else {
        alert('Failed to apply. Please try again.');
      }
    } finally {
      setQuickApplying(false);
    }
  };

  return (
    <Card className="job-card">
      <div className="job-card-header">
        <div className="job-card-title-section">
          <h3 className="job-title">{job.title}</h3>
          {job.employer?._id || job.employer ? (
            <Link
              to={ROUTES.USER_PROFILE.replace(':id', job.employer?._id || job.employer?.id || job.employer)}
              className="job-company"
              onClick={(e) => e.stopPropagation()}
            >
              {job.employer?.name || job.employer?.companyName || 'Company Name'}
            </Link>
          ) : (
            <p className="job-company">
              {job.employer?.name || job.employer?.companyName || 'Company Name'}
            </p>
          )}
        </div>
        <div className="job-card-badges">
          <span className="job-type-badge">{job.jobType}</span>
          {isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER && (
            <button
              className={`save-job-btn ${isSaved ? 'saved' : ''}`}
              onClick={handleSaveToggle}
              disabled={saving}
              title={isSaved ? 'Unsave job' : 'Save job'}
            >
              {isSaved ? '❤️' : '🤍'}
            </button>
          )}
        </div>
      </div>

      <p className="job-description">
        {job.description?.length > 150
          ? `${job.description.substring(0, 150)}...`
          : job.description}
      </p>

      <div className="job-card-details">
        <div className="job-detail-item">
          <span className="job-detail-label"><IoLocation /></span>
          <span>{job.location}</span>
        </div>
        {job.experienceLevel && (
          <div className="job-detail-item">
            <span className="job-detail-label"><SiLevelsdotfyi /></span>
            <span>{job.experienceLevel}</span>
          </div>
        )}
        {job.salaryRange && (
          <div className="job-detail-item">
            <span className="job-detail-label"><GiMoneyStack /></span>
            <span>{job.salaryRange}</span>
          </div>
        )}
        <div className="job-detail-item">
          <span className="job-detail-label"><SlCalender /></span>
          <span>{formatDate(job.createdAt)}</span>
        </div>
      </div>

      <div className="job-card-footer">
        <div className="job-card-actions">
          {isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER && (
            <Button
              variant="success"
              size="small"
              onClick={handleQuickApply}
              disabled={quickApplying}
            >
              {quickApplying ? 'Applying...' : 'Quick Apply'}
            </Button>
          )}
          <Link to={jobDetailPath}>
            <Button variant="primary" size="small">
              View Details
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
};

export default JobCard;
