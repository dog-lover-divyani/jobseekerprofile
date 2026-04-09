import { Navigate } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { ROUTES, STORAGE_KEYS } from '../../constants';

const ProtectedRoute = ({ children, role }) => {
  const { user, isAuthenticated, loading } = useContext(AuthContext);
  const token = localStorage.getItem(STORAGE_KEYS.TOKEN);

  // Show loading state while checking authentication
  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading-container">
            <div className="spinner" />
            <p>Checking authentication...</p>
          </div>
        </div>
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated || !token) {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  // Check role-based access if role is specified
  if (role && user?.role !== role) {
    // Redirect to appropriate dashboard based on user role
    const redirectPath = user?.role === 'jobseeker' 
      ? ROUTES.SEEKER_DASHBOARD 
      : ROUTES.EMPLOYER_DASHBOARD;
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
