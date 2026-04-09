import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobService, applicationService, savedJobService } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { ROUTES, USER_ROLES, APPLICATION_STATUS, UPLOADS_BASE_URL } from '../../constants';
import { formatDate } from '../../utils/helpers';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import Input from '../../components/Input/Input';
import Modal from '../../components/Modal/Modal';
import './Jobdetails.css';
import { IoLocation } from "react-icons/io5";
import { GiMoneyStack } from "react-icons/gi";
import { SlCalender } from "react-icons/sl";
import { SiLevelsdotfyi } from "react-icons/si";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applicationStatus, setApplicationStatus] = useState(null);
  const [checkingApplication, setCheckingApplication] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    fetchJobDetails();
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER && job) {
      checkApplicationStatus();
      checkSavedStatus();
    }
  }, [isAuthenticated, user, job]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await jobService.getById(id);
      setJob(res.data);
    } catch (err) {
      setError('Job not found or failed to load.');
    } finally {
      setLoading(false);
    }
  };

  const checkApplicationStatus = async () => {
    try {
      setCheckingApplication(true);
      const res = await applicationService.getMyApplications();
      const application = res.data.find((app) => app.job?._id === id);
      if (application) {
        setApplicationStatus(application.status);
      }
    } catch (err) {
      // Silently fail - user might not have applied
    } finally {
      setCheckingApplication(false);
    }
  };

  const checkSavedStatus = async () => {
    try {
      const res = await savedJobService.checkSaved(id);
      setIsSaved(res.data.isSaved);
    } catch (err) {
      // Silently fail
    }
  };

  const handleSaveToggle = async () => {
    if (!isAuthenticated || user?.role !== USER_ROLES.JOB_SEEKER) return;

    try {
      setSaving(true);
      if (isSaved) {
        await savedJobService.unsaveJob(id);
        setIsSaved(false);
      } else {
        await savedJobService.saveJob(id);
        setIsSaved(true);
      }
    } catch (err) {
      console.error('Failed to toggle save:', err);
    } finally {
      setSaving(false);
    }
  };

  const handleApply = () => {
    if (!isAuthenticated) {
      navigate(ROUTES.LOGIN);
      return;
    }
    if (user?.role !== USER_ROLES.JOB_SEEKER) {
      setApplyError('Only job seekers can apply for jobs.');
      return;
    }
    setApplyModalOpen(true);
  };

  const handleSubmitApplication = async () => {
    try {
      setApplying(true);
      setApplyError('');
      await jobService.apply(id, { resume: resumeFile, coverLetter });

      setApplicationStatus(APPLICATION_STATUS.APPLIED);
      setApplyModalOpen(false);
      setResumeFile(null);
      setCoverLetter('');
    } catch (err) {
      if (err.response?.status === 400) {
        setApplyError('You have already applied for this job.');
      } else {
        setApplyError(err.response?.data?.message || 'Failed to submit application.');
      }
    } finally {
      setApplying(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      [APPLICATION_STATUS.APPLIED]: { text: 'Applied', class: 'status-applied' },
      [APPLICATION_STATUS.ACCEPTED]: { text: 'Accepted', class: 'status-accepted' },
      [APPLICATION_STATUS.REJECTED]: { text: 'Rejected', class: 'status-rejected' },
    };
    const config = statusConfig[status] || { text: status, class: '' };
    return (
      <span className={`status-badge ${config.class}`}>{config.text}</span>
    );
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading job details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="page">
        <div className="container">
          <div className="error-container">
            <h3>Job Not Found</h3>
            <p>{error || 'The job you are looking for does not exist.'}</p>
            <Link to={ROUTES.HOME}>
              <Button variant="primary">Browse Jobs</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page job-details-page">
      <div className="container">
        <Link to={ROUTES.HOME} className="back-link">
          ← Back to Jobs
        </Link>

        <div className="job-details-header">
          <div className="job-details-main">
            <div>
              <h1 className="job-details-title">{job.title}</h1>
              {job.employer?._id || job.employer ? (
                <Link
                  to={ROUTES.USER_PROFILE.replace(':id', job.employer?._id || job.employer?.id || job.employer)}
                  className="job-details-company"
                >
                  {job.employer?.name || job.employer?.companyName || 'Company'}
                </Link>
              ) : (
                <p className="job-details-company">
                  {job.employer?.name || job.employer?.companyName || 'Company'}
                </p>
              )}
            </div>
            <div className="job-details-badges">
              <span className="job-type-badge-large">{job.jobType}</span>
              {applicationStatus && getStatusBadge(applicationStatus)}
              {isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER && (
                <button
                  className={`save-job-btn-large ${isSaved ? 'saved' : ''}`}
                  onClick={handleSaveToggle}
                  disabled={saving}
                  title={isSaved ? 'Unsave job' : 'Save job'}
                >
                  {isSaved ? '❤️ Saved' : '🤍 Save'}
                </button>
              )}
            </div>
          </div>

          <div className="job-details-meta">
            <div className="job-meta-item">
              <span className="job-meta-icon"><IoLocation /></span>
              <span>{job.location}</span>
            </div>
            {job.experienceLevel && (
              <div className="job-meta-item">
                <span className="job-meta-icon"><SiLevelsdotfyi /></span>
                <span>{job.experienceLevel} Level</span>
              </div>
            )}
            {job.salaryRange && (
              <div className="job-meta-item">
                <span className="job-meta-icon"><GiMoneyStack /></span>
                <span>{job.salaryRange}</span>
              </div>
            )}
            <div className="job-meta-item">
              <span className="job-meta-icon"><SlCalender /></span>
              <span>Posted {formatDate(job.createdAt)}</span>
            </div>
          </div>
        </div>

        <div className="job-details-content">
          <Card className="job-details-section">
            <h2>Job Description</h2>
            <p className="job-description-text">{job.description}</p>
          </Card>

          {job.responsibilities && (
            <Card className="job-details-section">
              <h2>Responsibilities</h2>
              <p className="job-description-text">{job.responsibilities}</p>
            </Card>
          )}

          {job.qualifications && (
            <Card className="job-details-section">
              <h2>Qualifications</h2>
              <p className="job-description-text">{job.qualifications}</p>
            </Card>
          )}

          {/* Company: about, benefits, size, website */}
          {job.employer && (job.employer.companyName || job.employer.companyDescription || (job.employer.companyBenefits && job.employer.companyBenefits.length) || job.employer.companySize || job.employer.website) && (
            <Card className="job-details-section job-details-company-block">
              <h2>About the Company</h2>
              <div className="company-block-header">
                {job.employer.companyLogo && (
                  <img
                    src={job.employer.companyLogo.startsWith('http') ? job.employer.companyLogo : `${UPLOADS_BASE_URL}/${job.employer.companyLogo}`}
                    alt=""
                    className="company-block-logo"
                  />
                )}
                <div>
                  <Link to={ROUTES.USER_PROFILE.replace(':id', job.employer._id)} className="company-block-name">
                    {job.employer.companyName || job.employer.name}
                  </Link>
                  {job.employer.companySize && <span className="company-block-size">{job.employer.companySize}</span>}
                </div>
              </div>
              {job.employer.companyDescription && (
                <p className="company-block-desc">{job.employer.companyDescription}</p>
              )}
              {job.employer.companyBenefits && job.employer.companyBenefits.length > 0 && (
                <div className="company-block-benefits">
                  <h3>Benefits</h3>
                  <ul>
                    {job.employer.companyBenefits.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
              {job.employer.website && (
                <a href={job.employer.website.startsWith('http') ? job.employer.website : `https://${job.employer.website}`} target="_blank" rel="noopener noreferrer" className="company-block-website">
                  Visit company website →
                </a>
              )}
            </Card>
          )}

          <div className="job-details-actions">
            {isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER ? (
              applicationStatus ? (
                <div className="application-status-message">
                  <p>You have already applied for this position.</p>
                  <p className="application-status-text">
                    Status: {getStatusBadge(applicationStatus)}
                  </p>
                </div>
              ) : (
                <Button
                  variant="primary"
                  size="large"
                  onClick={handleApply}
                  loading={checkingApplication}
                >
                  Apply Now
                </Button>
              )
            ) : isAuthenticated ? (
              <p className="apply-message">
                Only job seekers can apply for jobs.
              </p>
            ) : (
              <div className="apply-message">
                <p>Please log in as a job seeker to apply for this position.</p>
                <Link to={ROUTES.LOGIN}>
                  <Button variant="primary" size="large">
                    Login to Apply
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => {
          setApplyModalOpen(false);
          setApplyError('');
        }}
        title="Apply for this Position"
      >
        {applyError && (
          <div className="error-message mb-4">
            {applyError}
          </div>
        )}
        <div className="apply-modal-content">
          <p>You are about to apply for:</p>
          <h3 className="apply-modal-title">{job.title}</h3>

          <div className="input-group apply-modal-group-spaced">
            <label className="input-label">
              Resume/CV (Optional)
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResumeFile(e.target.files[0])}
              className="input"
            />
            {resumeFile && (
              <p className="apply-modal-filehint">
                Selected: {resumeFile.name}
              </p>
            )}
          </div>

          <div className="input-group">
            <label className="input-label">
              Cover Letter (Optional)
            </label>
            <textarea
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              className="input input-textarea"
              rows={6}
              placeholder="Write a cover letter to introduce yourself..."
            />
          </div>

          <div className="apply-modal-actions">
            <Button
              variant="outline"
              onClick={() => {
                setApplyModalOpen(false);
                setApplyError('');
                setResumeFile(null);
                setCoverLetter('');
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSubmitApplication}
              loading={applying}
            >
              Submit Application
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default JobDetails;
