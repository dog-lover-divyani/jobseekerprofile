import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Jobs from './pages/Jobs/Jobs';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import SeekerDashboard from './pages/SeekerDashboard/SeekerDashboard';
import EmployerDashboard from './pages/EmployerDashboard/EmployerDashboard';
import JobDetails from './pages/Jobdetails/Jobdetails';
import Profile from './pages/Profile/Profile';
import SavedJobs from './pages/SavedJobs/SavedJobs';
import JobAlerts from './pages/JobAlerts/JobAlerts';
import CompanyProfile from './pages/CompanyProfile/CompanyProfile';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';
import AuthProvider from './context/AuthContext';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import { ROUTES, USER_ROLES } from './constants';
import ScrollToTop from './components/ScrollToTop/ScrollToTop';
import Privacy from './pages/Legal/Privacy';
import Terms from './pages/Legal/Terms';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-wrap">
          <Navbar />
          <ScrollToTop />
          <main className="app-main">
            <Routes>
          <Route path={ROUTES.HOME} element={<Jobs />} />
          <Route path={ROUTES.LOGIN} element={<Login />} />
          <Route path={ROUTES.REGISTER} element={<Register />} />
          <Route path={ROUTES.JOB_DETAILS} element={<JobDetails />} />
          <Route path={ROUTES.USER_PROFILE} element={<CompanyProfile />} />
          <Route
            path={ROUTES.PROFILE}
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.SAVED_JOBS}
            element={
              <ProtectedRoute role={USER_ROLES.JOB_SEEKER}>
                <SavedJobs />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.JOB_ALERTS}
            element={
              <ProtectedRoute role={USER_ROLES.JOB_SEEKER}>
                <JobAlerts />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.SEEKER_DASHBOARD}
            element={
              <ProtectedRoute role={USER_ROLES.JOB_SEEKER}>
                <SeekerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path={ROUTES.EMPLOYER_DASHBOARD}
            element={
              <ProtectedRoute role={USER_ROLES.EMPLOYER}>
                <EmployerDashboard />
              </ProtectedRoute>
            }
          />
          <Route path={ROUTES.PRIVACY} element={<Privacy />} />
          <Route path={ROUTES.TERMS} element={<Terms />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
