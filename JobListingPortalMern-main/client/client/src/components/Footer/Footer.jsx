import { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES, USER_ROLES } from '../../constants';
import { FaInstagram, FaLinkedin, FaTwitter, FaGlobe } from 'react-icons/fa';
import { subscriberService } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import './Footer.css';

const Footer = () => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null); // 'success' | 'info' | 'error'
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    try {
      setSubmitting(true);
      setStatus(null);
      const res = await subscriberService.subscribe(email.trim());
      const msg = res?.data?.message || 'Subscribed successfully!';
      if (res?.data?.already) {
        setStatus('info');
      } else {
        setStatus('success');
        setEmail('');
      }
      setStatusMsg(msg);
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to subscribe. Please try again later.';
      setStatus('error');
      setStatusMsg(msg);
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <footer className="footer">
      <div className="container">
      <div className="footer-inner">
        <div className="footer-main">
          <Link to={ROUTES.HOME} className="footer-logo">JobPortal</Link>
          <p className="footer-tagline">Connect talent with opportunity. Find your next role or hire your next star.</p>
          <div className="footer-social">
            <a href="https://www.yourcompany.com" target="_blank" rel="noreferrer" aria-label="Company Website" className="social-link"><FaGlobe /></a>
            <a href="https://instagram.com/yourcompany" target="_blank" rel="noreferrer" aria-label="Instagram" className="social-link"><FaInstagram /></a>
            <a href="https://www.linkedin.com/company/yourcompany" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="social-link"><FaLinkedin /></a>
            <a href="https://twitter.com/yourcompany" target="_blank" rel="noreferrer" aria-label="Twitter" className="social-link"><FaTwitter /></a>
          </div>
          <form className="newsletter-form" onSubmit={handleSubscribe}>
            <label htmlFor="newsletter" className="newsletter-label">Stay in the loop</label>
            <div className="newsletter-input-group">
              <input
                id="newsletter"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email"
                className="newsletter-input"
                disabled={submitting}
              />
              <button type="submit" className="newsletter-button" disabled={submitting}>
                {submitting ? 'Subscribing…' : 'Subscribe'}
              </button>
            </div>
            {status && (
              <div className={`newsletter-status status-${status}`}>{statusMsg}</div>
            )}
          </form>
        </div>
          <div className="footer-links">
          <div className="footer-col">
            <h4>Resources</h4>
            <Link to={ROUTES.JOBS}>Browse Jobs</Link>
            <Link to={ROUTES.SAVED_JOBS}>Saved Jobs</Link>
            <Link to={ROUTES.JOB_ALERTS}>Job Alerts</Link>
          </div>
          <div className="footer-col">
            <h4>Dashboards</h4>
            {(!isAuthenticated) && (
              <>
                <Link to={ROUTES.SEEKER_DASHBOARD}>Job Seeker</Link>
                <Link to={ROUTES.EMPLOYER_DASHBOARD}>Employer</Link>
              </>
            )}
            {(isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER) && (
              <Link to={ROUTES.SEEKER_DASHBOARD}>Job Seeker</Link>
            )}
            {(isAuthenticated && user?.role === USER_ROLES.EMPLOYER) && (
              <Link to={ROUTES.EMPLOYER_DASHBOARD}>Employer</Link>
            )}
          </div>
          <div className="footer-col">
            <h4>Company</h4>
            <Link to={ROUTES.PROFILE}>My Profile</Link>
            <Link to={ROUTES.PRIVACY}>Privacy Policy</Link>
            <Link to={ROUTES.TERMS}>Terms of Service</Link>
          </div>
        </div>
      </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <p>© {new Date().getFullYear()} JobPortal. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
