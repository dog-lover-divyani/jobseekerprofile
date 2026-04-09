import { useState, useEffect, useRef } from 'react';
import { applicationService, analyticsService } from '../../services/api';
import { APPLICATION_STATUS, UPLOADS_BASE_URL } from '../../constants';
import Modal from '../Modal/Modal';
import Button from '../Button/Button';
import './ApplicantsModal.css';

const ApplicantsModal = ({ isOpen, onClose, job }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [expandedApp, setExpandedApp] = useState(null);
  const viewedApplicantIds = useRef(new Set());

  useEffect(() => {
    if (isOpen && job?._id) {
      viewedApplicantIds.current.clear();
      fetchApplications();
    } else {
      setApplications([]);
      setError('');
    }
  }, [isOpen, job?._id]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await applicationService.getApplicationsByJob(job._id);
      setApplications(res.data);
    } catch (err) {
      setError('Failed to load applicants.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (applicationId, status) => {
    try {
      setUpdatingId(applicationId);
      await applicationService.updateStatus(applicationId, status);
      setApplications((prev) =>
        prev.map((a) =>
          a._id === applicationId ? { ...a, status } : a
        )
      );
    } catch (err) {
      setError('Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusClass = (status) => {
    if (status === APPLICATION_STATUS.ACCEPTED) return 'status-accepted';
    if (status === APPLICATION_STATUS.REJECTED) return 'status-rejected';
    return 'status-applied';
  };

  if (!job) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Applicants for "${job.title}"`}
    >
      {loading && (
        <div className="applicants-loading">
          <div className="spinner" />
          <p>Loading applicants...</p>
        </div>
      )}

      {error && !loading && (
        <div className="applicants-error">
          <p>{error}</p>
          <Button variant="outline" size="small" onClick={fetchApplications}>
            Retry
          </Button>
        </div>
      )}

      {!loading && !error && applications.length === 0 && (
        <div className="applicants-empty">
          <p>No applications yet.</p>
        </div>
      )}

      {!loading && !error && applications.length > 0 && (
        <ul className="applicants-list">
          {applications.map((app) => (
            <li key={app._id} className="applicant-card">
              <div className="applicant-header">
                <div className="applicant-info">
                  <strong>{app.applicant?.name || 'Applicant'}</strong>
                  <span className="applicant-email">{app.applicant?.email}</span>
                  {app.applicant?.phone && (
                    <span className="applicant-phone">📞 {app.applicant.phone}</span>
                  )}
                  <span className={`applicant-status ${getStatusClass(app.status)}`}>
                    {app.status}
                  </span>
                </div>
                <div className="applicant-actions">
                  <Button
                    variant="outline"
                    size="small"
                    onClick={() => {
                      const next = expandedApp === app._id ? null : app._id;
                      if (next && app.applicant?._id && !viewedApplicantIds.current.has(app.applicant._id)) {
                        viewedApplicantIds.current.add(app.applicant._id);
                        analyticsService.incrementProfileViews(app.applicant._id).catch(() => {});
                      }
                      setExpandedApp(next);
                    }}
                  >
                    {expandedApp === app._id ? '▼ Hide Details' : '▶ View Details'}
                  </Button>
                  {app.status === APPLICATION_STATUS.APPLIED && (
                    <>
                      <Button
                        variant="success"
                        size="small"
                        loading={updatingId === app._id}
                        onClick={() =>
                          handleUpdateStatus(app._id, APPLICATION_STATUS.ACCEPTED)
                        }
                      >
                        Accept
                      </Button>
                      <Button
                        variant="danger"
                        size="small"
                        disabled={updatingId === app._id}
                        onClick={() =>
                          handleUpdateStatus(app._id, APPLICATION_STATUS.REJECTED)
                        }
                      >
                        Reject
                      </Button>
                    </>
                  )}
                </div>
              </div>
              
              {expandedApp === app._id && app.applicant && (
                <div className="applicant-details">
                  {app.applicant.bio && (
                    <div className="detail-section">
                      <h4>Bio</h4>
                      <p>{app.applicant.bio}</p>
                    </div>
                  )}
                  
                  {app.applicant.skills && app.applicant.skills.length > 0 && (
                    <div className="detail-section">
                      <h4>Skills</h4>
                      <div className="skills-list">
                        {app.applicant.skills.map((skill, idx) => (
                          <span key={idx} className="skill-tag">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {app.applicant.experience && app.applicant.experience.length > 0 && (
                    <div className="detail-section">
                      <h4>Experience</h4>
                      {app.applicant.experience.map((exp, idx) => (
                        <div key={idx} className="experience-item">
                          <strong>{exp.title}</strong> at {exp.company}
                          {exp.startDate && (
                            <span className="date-range">
                              {new Date(exp.startDate).toLocaleDateString()} - 
                              {exp.current ? ' Present' : exp.endDate ? new Date(exp.endDate).toLocaleDateString() : ''}
                            </span>
                          )}
                          {exp.description && <p>{exp.description}</p>}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {app.applicant.education && app.applicant.education.length > 0 && (
                    <div className="detail-section">
                      <h4>Education</h4>
                      {app.applicant.education.map((edu, idx) => (
                        <div key={idx} className="education-item">
                          <strong>{edu.degree}</strong> in {edu.field} from {edu.school}
                          {edu.startDate && (
                            <span className="date-range">
                              {new Date(edu.startDate).toLocaleDateString()} - 
                              {edu.current ? ' Present' : edu.endDate ? new Date(edu.endDate).toLocaleDateString() : ''}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {app.resume && (
                    <div className="detail-section">
                      <h4>Resume</h4>
                      <a href={`${UPLOADS_BASE_URL}/${app.resume}`} target="_blank" rel="noopener noreferrer" className="resume-link">
                        📄 View Resume
                      </a>
                    </div>
                  )}
                  
                  {app.coverLetter && (
                    <div className="detail-section">
                      <h4>Cover Letter</h4>
                      <p className="cover-letter">{app.coverLetter}</p>
                    </div>
                  )}
                  
                  {app.applicant.location && (
                    <div className="detail-section">
                      <h4>Location</h4>
                      <p>📍 {app.applicant.location}</p>
                    </div>
                  )}
                  
                  {app.applicant.website && (
                    <div className="detail-section">
                      <h4>Website</h4>
                      <a href={app.applicant.website} target="_blank" rel="noopener noreferrer">
                        {app.applicant.website}
                      </a>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
};

export default ApplicantsModal;
