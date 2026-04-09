// Validation utilities

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validateRequired = (value) => {
  return value && value.trim().length > 0;
};

export const validateForm = (fields) => {
  const errors = {};
  
  Object.keys(fields).forEach((key) => {
    const field = fields[key];
    if (field.required && !validateRequired(field.value)) {
      errors[key] = `${field.label || key} is required`;
    } else if (field.type === 'email' && !validateEmail(field.value)) {
      errors[key] = 'Please enter a valid email address';
    } else if (field.type === 'password' && !validatePassword(field.value)) {
      errors[key] = 'Password must be at least 6 characters';
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
