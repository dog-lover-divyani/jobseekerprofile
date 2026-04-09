import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/variables.css';
import './styles/base.css';
import './styles/layout.css';

// Initialize theme from localStorage (defaults to light)
const storedTheme = localStorage.getItem('jobportal-theme');
const initialTheme = storedTheme || 'light';
document.documentElement.dataset.theme = initialTheme;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
