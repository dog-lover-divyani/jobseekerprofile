import { useState, useEffect } from 'react';
import Input from '../Input/Input';
import Button from '../Button/Button';
import './JobForm.css';

const JOB_TYPES = ['Full-time', 'Part-time', 'Internship', 'Remote'];
const EXPERIENCE_LEVELS = [
  { value: '', label: 'Not specified' },
  { value: 'Entry', label: 'Entry Level' },
  { value: 'Mid', label: 'Mid Level' },
  { value: 'Senior', label: 'Senior Level' },
];

const JobForm = ({ job, onSubmit, onCancel, loading = false }) => {
  const isEdit = !!job;
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    qualifications: '',
    responsibilities: '',
    location: '',
    salaryRange: '',
    jobType: 'Full-time',
    experienceLevel: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title || '',
        description: job.description || '',
        qualifications: job.qualifications || '',
        responsibilities: job.responsibilities || '',
        location: job.location || '',
        salaryRange: job.salaryRange || '',
        jobType: job.jobType || 'Full-time',
        experienceLevel: job.experienceLevel || '',
      });
    }
  }, [job]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.title?.trim()) newErrors.title = 'Title is required';
    if (!formData.description?.trim()) newErrors.description = 'Description is required';
    if (!formData.location?.trim()) newErrors.location = 'Location is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="job-form">
      <Input
        label="Job Title"
        name="title"
        value={formData.title}
        onChange={handleChange}
        placeholder="e.g. Senior React Developer"
        error={errors.title}
        required
      />

      <div className="input-group">
        <label htmlFor="description" className="input-label">
          Description <span className="required">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Describe the role and what you're looking for..."
          className={`input input-textarea ${errors.description ? 'input-error' : ''}`}
          rows={4}
        />
        {errors.description && (
          <span className="input-error-message">{errors.description}</span>
        )}
      </div>

      <div className="input-group">
        <label htmlFor="qualifications" className="input-label">
          Qualifications
        </label>
        <textarea
          id="qualifications"
          name="qualifications"
          value={formData.qualifications}
          onChange={handleChange}
          placeholder="Required skills, experience, education..."
          className="input input-textarea"
          rows={3}
        />
      </div>

      <div className="input-group">
        <label htmlFor="responsibilities" className="input-label">
          Responsibilities
        </label>
        <textarea
          id="responsibilities"
          name="responsibilities"
          value={formData.responsibilities}
          onChange={handleChange}
          placeholder="Key responsibilities..."
          className="input input-textarea"
          rows={3}
        />
      </div>

      <Input
        label="Location"
        name="location"
        value={formData.location}
        onChange={handleChange}
        placeholder="e.g. New York, NY or Remote"
        error={errors.location}
        required
      />

      <Input
        label="Salary Range"
        name="salaryRange"
        value={formData.salaryRange}
        onChange={handleChange}
        placeholder="e.g. $80k - $120k"
      />

      <div className="job-form-row">
        <div className="input-group">
          <label htmlFor="jobType" className="input-label">
            Job Type <span className="required">*</span>
          </label>
          <select
            id="jobType"
            name="jobType"
            value={formData.jobType}
            onChange={handleChange}
            className="input filter-select"
          >
            {JOB_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </div>
        <div className="input-group">
          <label htmlFor="experienceLevel" className="input-label">
            Experience Level
          </label>
          <select
            id="experienceLevel"
            name="experienceLevel"
            value={formData.experienceLevel}
            onChange={handleChange}
            className="input filter-select"
          >
            {EXPERIENCE_LEVELS.map((opt) => (
              <option key={opt.value || 'any'} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="job-form-actions">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" loading={loading}>
          {isEdit ? 'Update Job' : 'Create Job'}
        </Button>
      </div>
    </form>
  );
};

export default JobForm;
