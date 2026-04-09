import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { authService } from '../../services/api';
import { validateForm } from '../../utils/validation';
import { ROUTES } from '../../constants';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
    setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    // Validate form
    const validation = validateForm({
      email: { value: formData.email, type: 'email', required: true, label: 'Email' },
      password: { value: formData.password, type: 'password', required: true, label: 'Password' },
    });

    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login(formData);
      login(response.data);
      // Redirect based on user role
      const redirectPath = response.data.user.role === 'jobseeker' 
        ? ROUTES.SEEKER_DASHBOARD 
        : ROUTES.EMPLOYER_DASHBOARD;
      navigate(redirectPath);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message || 'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Welcome back</h2>
          <p>Login to continue to your account</p>
        </div>

        {errorMessage && <div className="error-message">{errorMessage}</div>}

        <form onSubmit={handleSubmit}>
          <Input
            label="Email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
            error={errors.email}
            required
          />

          <Input
            label="Password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            error={errors.password}
            required
          />

          <Button type="submit" fullWidth loading={loading}>
            Login
          </Button>
        </form>

        <div className="auth-footer">
          <p>
            Don't have an account? <Link to={ROUTES.REGISTER}>Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
