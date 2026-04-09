import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ROUTES, USER_ROLES } from '../../constants';
import Button from '../Button/Button';
import ThemeSwitcher from '../ThemeSwitcher/ThemeSwitcher';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useContext(AuthContext);

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  const getDashboardPath = () => {
    return user?.role === USER_ROLES.JOB_SEEKER
      ? ROUTES.SEEKER_DASHBOARD
      : ROUTES.EMPLOYER_DASHBOARD;
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={ROUTES.HOME} className="logo">
          JobPortal
        </Link>

        <nav className="navbar-nav">
          <Link to={ROUTES.HOME} className="nav-link">
            Jobs
          </Link>

          <ThemeSwitcher />

          {isAuthenticated ? (
            <>
              <Link to={getDashboardPath()} className="nav-link">
                Dashboard
              </Link>
              {user?.role === USER_ROLES.JOB_SEEKER && (
                <>
                  <Link to={ROUTES.SAVED_JOBS} className="nav-link">
                    Saved Jobs
                  </Link>
                  <Link to={ROUTES.JOB_ALERTS} className="nav-link">
                    Job Alerts
                  </Link>
                </>
              )}
              <Link to={ROUTES.PROFILE} className="nav-link">
                Profile
              </Link>
              <div className="navbar-user">
                <span className="user-name">{user?.name || 'User'}👋</span>
                <Button
                  variant="outline"
                  size="small"
                  onClick={handleLogout}
                  className="logout-btn"
                >
                  Logout
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link to={ROUTES.LOGIN} className="nav-link">
                Login
              </Link>
              <Link to={ROUTES.REGISTER} className="nav-link nav-cta">
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
