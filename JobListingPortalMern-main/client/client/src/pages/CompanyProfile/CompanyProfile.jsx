import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { userService, jobService } from '../../services/api';
import { ROUTES, UPLOADS_BASE_URL } from '../../constants';
import JobCard from '../../components/JobCard/JobCard';
import Button from '../../components/Button/Button';
import Card from '../../components/Card/Card';
import './CompanyProfile.css';

const CompanyProfile = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCompanyProfile();
  }, [id]);

  const fetchCompanyProfile = async () => {
    try {
      setLoading(true);
      setError('');
      const companyRes = await userService.getUserById(id);
      setCompany(companyRes.data);
      
      // Fetch all jobs and filter by employer
      const jobsRes = await jobService.getAll();
      const employerJobs = jobsRes.data.filter(
        (job) => 
          (job.employer?._id && job.employer._id === id) || 
          (typeof job.employer === 'string' && job.employer === id) ||
          (job.employer?.id && job.employer.id === id)
      );
      setJobs(employerJobs);
    } catch (err) {
      setError('Company profile not found.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading company profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="page">
        <div className="container">
          <div className="error-container">
            <h3>Company Not Found</h3>
            <p>{error || 'The company profile you are looking for does not exist.'}</p>
            <Link to={ROUTES.HOME}>
              <Button variant="primary">Browse Jobs</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page company-profile-page">
      <div className="container">
        <Link to={ROUTES.HOME} className="back-link">
          ← Back to Jobs
        </Link>

        <div className="company-header">
          <div className="company-info">
            {company.companyLogo && (
              <div className="company-logo">
                <img src={company.companyLogo.startsWith('http') ? company.companyLogo : `${UPLOADS_BASE_URL}/${company.companyLogo}`} alt={company.companyName || company.name} />
              </div>
            )}
            <div>
              <h1 className="company-name">
                {company.companyName || company.name}
              </h1>
              {company.companyDescription && (
                <p className="company-tagline">{company.companyDescription}</p>
              )}
            </div>
          </div>
        </div>

        <div className="company-details">
          <Card className="company-details-card">
            <h2>About {company.companyName || company.name}</h2>
            {company.bio && (
              <p className="company-bio">{company.bio}</p>
            )}
            {!company.bio && company.companyDescription && (
              <p className="company-bio">{company.companyDescription}</p>
            )}

            {company.companyBenefits && company.companyBenefits.length > 0 && (
              <div className="company-benefits-block">
                <h3>Benefits</h3>
                <ul>
                  {company.companyBenefits.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="company-info-grid">
              {company.location && (
                <div>
                  <span className="info-label">📍 Location</span>
                  <span className="info-value">{company.location}</span>
                </div>
              )}
              {company.companySize && (
                <div>
                  <span className="info-label">👥 Company Size</span>
                  <span className="info-value">{company.companySize}</span>
                </div>
              )}
              {company.website && (
                <div>
                  <span className="info-label">🌐 Website</span>
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="info-value"
                  >
                    {company.website}
                  </a>
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="company-jobs">
          <h2 className="section-title">
            Open Positions ({jobs.length})
          </h2>
          {jobs.length === 0 ? (
            <div className="empty-state">
              <p>No open positions at the moment.</p>
            </div>
          ) : (
            <div className="jobs-grid">
              {jobs.map((job) => (
                <JobCard key={job._id} job={job} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyProfile;
