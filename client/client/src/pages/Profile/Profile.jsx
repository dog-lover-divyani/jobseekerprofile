import { useState, useEffect, useContext } from 'react';
import { userService } from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { USER_ROLES, UPLOADS_BASE_URL } from '../../constants';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import Modal from '../../components/Modal/Modal';
import './Profile.css';

const Profile = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await userService.getProfile();
      setProfile(res.data);
      setFormData(res.data);
    } catch (err) {
      setError('Failed to load profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleArrayChange = (field, index, value) => {
    setFormData((prev) => {
      const newArray = [...(prev[field] || [])];
      newArray[index] = { ...newArray[index], ...value };
      return { ...prev, [field]: newArray };
    });
  };

  const handleAddArrayItem = (field, defaultItem) => {
    setFormData((prev) => ({
      ...prev,
      [field]: [...(prev[field] || []), defaultItem],
    }));
  };

  const handleRemoveArrayItem = (field, index) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      const res = await userService.updateProfile(formData);
      setProfile(res.data);
      updateUser(res.data);
      setEditModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="container">
          <div className="loading-container">
            <div className="spinner" />
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  const isJobSeeker = user?.role === USER_ROLES.JOB_SEEKER;

  return (
    <div className="page profile-page">
      <div className="container">
        <div className="profile-header">
          <div>
            <h1 className="section-title">My Profile</h1>
            <p className="section-subtitle">Manage your profile information</p>
          </div>
          <Button onClick={() => setEditModalOpen(true)}>Edit Profile</Button>
        </div>

        {error && (
          <div className="error-message mb-6">
            {error}
          </div>
        )}

        {profile && (
          <div className="profile-content">
            {/* Profile hero: name + contact */}
            <div className="profile-card profile-hero">
              <h1 className="profile-name">{profile.name}</h1>
              <p className="profile-role">{isJobSeeker ? 'Job Seeker' : 'Employer'}</p>
              <div className="profile-contact-grid">
                <div className="profile-contact-item">
                  <span className="profile-contact-label">Email</span>
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                </div>
                {profile.phone && (
                  <div className="profile-contact-item">
                    <span className="profile-contact-label">Phone</span>
                    <a href={`tel:${profile.phone}`}>{profile.phone}</a>
                  </div>
                )}
                {profile.location && (
                  <div className="profile-contact-item">
                    <span className="profile-contact-label">Location</span>
                    <span>{profile.location}</span>
                  </div>
                )}
              </div>
              {isJobSeeker && (profile.github || profile.linkedIn || profile.portfolio || profile.twitter) && (
                <div className="profile-links">
                  <h3 className="profile-section-heading">Connect</h3>
                  <div className="profile-links-list">
                    {profile.github && <a href={profile.github.startsWith('http') ? profile.github : `https://github.com/${profile.github.replace(/^@?\/?/, '')}`} target="_blank" rel="noopener noreferrer" className="profile-link profile-link-github">GitHub</a>}
                    {profile.linkedIn && <a href={profile.linkedIn.startsWith('http') ? profile.linkedIn : `https://linkedin.com/in/${profile.linkedIn.replace(/^\/?in\/?/, '')}`} target="_blank" rel="noopener noreferrer" className="profile-link profile-link-linkedin">LinkedIn</a>}
                    {profile.portfolio && <a href={profile.portfolio.startsWith('http') ? profile.portfolio : `https://${profile.portfolio}`} target="_blank" rel="noopener noreferrer" className="profile-link profile-link-portfolio">Portfolio</a>}
                    {profile.twitter && <a href={profile.twitter.startsWith('http') ? profile.twitter : `https://twitter.com/${profile.twitter.replace(/^@?/, '')}`} target="_blank" rel="noopener noreferrer" className="profile-link profile-link-twitter">Twitter</a>}
                  </div>
                </div>
              )}
              {profile.bio && (
                <div className="profile-bio">
                  <h3 className="profile-section-heading">About</h3>
                  <p>{profile.bio}</p>
                </div>
              )}
            </div>

            {isJobSeeker ? (
              <>
                {profile.skills && profile.skills.length > 0 && (
                  <div className="profile-card">
                    <h2 className="profile-card-title">Skills</h2>
                    <div className="skills-list">
                      {profile.skills.map((skill, idx) => (
                        <span key={idx} className="skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {profile.experience && profile.experience.length > 0 && (
                  <div className="profile-card">
                    <h2 className="profile-card-title">Work Experience</h2>
                    {profile.experience.map((exp, idx) => (
                      <div key={idx} className="experience-item">
                        <div className="experience-header">
                          <h3 className="experience-title">{exp.title}</h3>
                          <span className="experience-company">{exp.company}</span>
                        </div>
                        <p className="experience-date">
                          {exp.startDate ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                          {' — '}
                          {exp.current ? 'Present' : exp.endDate ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                        </p>
                        {exp.description && <p className="experience-desc">{exp.description}</p>}
                      </div>
                    ))}
                  </div>
                )}

                {profile.education && profile.education.length > 0 && (
                  <div className="profile-card">
                    <h2 className="profile-card-title">Education</h2>
                    {profile.education.map((edu, idx) => (
                      <div key={idx} className="education-item">
                        <div className="education-header">
                          <h3 className="education-degree">{edu.degree}</h3>
                          <span className="education-field">{edu.field}</span>
                        </div>
                        <p className="education-school">{edu.school}</p>
                        <p className="education-date">
                          {edu.startDate ? new Date(edu.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                          {' — '}
                          {edu.current ? 'Present' : edu.endDate ? new Date(edu.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <>
                {profile.companyName && (
                  <div className="profile-card profile-company-card">
                    <h2 className="profile-card-title">Company Information</h2>
                    {profile.companyLogo && (
                      <div className="company-logo-section">
                        <img src={profile.companyLogo.startsWith('http') ? profile.companyLogo : `${UPLOADS_BASE_URL}/${profile.companyLogo}`} alt="Company Logo" className="company-logo" />
                      </div>
                    )}
                    {profile.companyCoverImage && (
                      <div className="company-cover-section">
                        <img src={profile.companyCoverImage.startsWith('http') ? profile.companyCoverImage : `${UPLOADS_BASE_URL}/${profile.companyCoverImage}`} alt="Company Cover" className="company-cover" />
                      </div>
                    )}
                    <div className="profile-info-grid">
                      <div>
                        <label>Company Name</label>
                        <p>{profile.companyName}</p>
                      </div>
                      {profile.companySize && (
                        <div>
                          <label>Company Size</label>
                          <p>{profile.companySize}</p>
                        </div>
                      )}
                    </div>
                    {profile.companyDescription && (
                      <div className="profile-bio">
                        <label>Company Description</label>
                        <p>{profile.companyDescription}</p>
                      </div>
                    )}
                    {profile.companyBenefits && profile.companyBenefits.length > 0 && (
                      <div className="company-benefits">
                        <label>Company Benefits</label>
                        <div className="benefits-list">
                          {profile.companyBenefits.map((benefit, idx) => (
                            <span key={idx} className="benefit-tag">
                              {benefit}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Edit Profile Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setFormData(profile || {});
          setError('');
        }}
        title="Edit Profile"
      >
        <ProfileEditForm
          formData={formData}
          onChange={handleChange}
          onArrayChange={handleArrayChange}
          onAddArrayItem={handleAddArrayItem}
          onRemoveArrayItem={handleRemoveArrayItem}
          isJobSeeker={isJobSeeker}
          onSave={handleSave}
          onCancel={() => {
            setEditModalOpen(false);
            setFormData(profile || {});
            setError('');
          }}
          saving={saving}
          error={error}
        />
      </Modal>
    </div>
  );
};

// Profile Edit Form Component
const ProfileEditForm = ({
  formData,
  onChange,
  onArrayChange,
  onAddArrayItem,
  onRemoveArrayItem,
  isJobSeeker,
  onSave,
  onCancel,
  saving,
  error,
}) => {
  const [skillInput, setSkillInput] = useState('');

  const defaultExperience = () => ({ title: '', company: '', startDate: '', endDate: '', current: false, description: '' });
  const defaultEducation = () => ({ degree: '', school: '', field: '', startDate: '', endDate: '', current: false });

  const handleAddSkill = () => {
    if (skillInput.trim()) {
      onAddArrayItem('skills', skillInput.trim());
      setSkillInput('');
    }
  };

  const handleAddBenefit = () => {
    if (skillInput.trim()) {
      onAddArrayItem('companyBenefits', skillInput.trim());
      setSkillInput('');
    }
  };

  return (
    <div className="profile-edit-form">
      {error && (
        <div className="error-message mb-4">
          {error}
        </div>
      )}

      <Input
        label="Name"
        name="name"
        value={formData.name || ''}
        onChange={onChange}
        required
      />

      <Input
        label="Phone"
        name="phone"
        value={formData.phone || ''}
        onChange={onChange}
        placeholder="+1234567890"
      />

      <Input
        label="Location"
        name="location"
        value={formData.location || ''}
        onChange={onChange}
        placeholder="City, Country"
      />

      {/* Website field removed as requested */}

      <div className="input-group">
        <label className="input-label">Bio</label>
        <textarea
          name="bio"
          value={formData.bio || ''}
          onChange={onChange}
          className="input input-textarea"
          rows={4}
          placeholder="Tell us about yourself..."
        />
      </div>

      {isJobSeeker ? (
        <>
          <div className="input-group">
            <label className="input-label">Skills</label>
            <div className="skills-input">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddSkill())}
                placeholder="Add a skill and press Enter"
                className="input"
              />
              <Button type="button" onClick={handleAddSkill} size="small">
                Add
              </Button>
            </div>
            {formData.skills && formData.skills.length > 0 && (
              <div className="skills-list mt-2">
                {formData.skills.map((skill, idx) => (
                  <span key={idx} className="skill-tag">
                    {skill}
                    <button
                      type="button"
                      onClick={() => onRemoveArrayItem('skills', idx)}
                      className="skill-remove"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="input-group">
            <label className="input-label">Professional links</label>
            <Input name="github" value={formData.github || ''} onChange={onChange} placeholder="GitHub URL or username" />
            <Input name="linkedIn" value={formData.linkedIn || ''} onChange={onChange} placeholder="LinkedIn URL or username" />
            <Input name="portfolio" value={formData.portfolio || ''} onChange={onChange} placeholder="Portfolio URL" />
            <Input name="twitter" value={formData.twitter || ''} onChange={onChange} placeholder="Twitter / X URL or @username" />
          </div>

          <div className="input-group">
            <label className="input-label">Work Experience</label>
            {(formData.experience || []).map((exp, idx) => (
              <div key={idx} className="array-item-block">
                <Input name="title" label="Title" value={exp.title || ''} onChange={(e) => onArrayChange('experience', idx, { title: e.target.value })} placeholder="Job title" />
                <Input name="company" label="Company" value={exp.company || ''} onChange={(e) => onArrayChange('experience', idx, { company: e.target.value })} placeholder="Company name" />
                <div className="input-row">
                  <div className="input-group">
                    <label className="input-label">Start</label>
                    <input type="month" className="input" value={exp.startDate ? new Date(exp.startDate).toISOString().slice(0, 7) : ''} onChange={(e) => onArrayChange('experience', idx, { startDate: e.target.value ? new Date(e.target.value + '-01') : '' })} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">End</label>
                    <input type="month" className="input" value={exp.endDate ? new Date(exp.endDate).toISOString().slice(0, 7) : ''} onChange={(e) => onArrayChange('experience', idx, { endDate: e.target.value ? new Date(e.target.value + '-01') : '' })} disabled={!!exp.current} />
                  </div>
                </div>
                <label className="checkbox-label"><input type="checkbox" checked={!!exp.current} onChange={(e) => onArrayChange('experience', idx, { current: e.target.checked, endDate: e.target.checked ? '' : (exp.endDate || '') })} /> Current role</label>
                <div className="input-group">
                  <label className="input-label">Description (optional)</label>
                  <textarea value={exp.description || ''} onChange={(e) => onArrayChange('experience', idx, { description: e.target.value })} className="input input-textarea" rows={2} placeholder="Key responsibilities and achievements" />
                </div>
                <Button type="button" variant="outline" size="small" onClick={() => onRemoveArrayItem('experience', idx)}>Remove</Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="small" onClick={() => onAddArrayItem('experience', defaultExperience())}>+ Add Experience</Button>
          </div>

          <div className="input-group">
            <label className="input-label">Education</label>
            {(formData.education || []).map((edu, idx) => (
              <div key={idx} className="array-item-block">
                <Input name="degree" label="Degree" value={edu.degree || ''} onChange={(e) => onArrayChange('education', idx, { degree: e.target.value })} placeholder="e.g. B.S. Computer Science" />
                <Input name="school" label="School" value={edu.school || ''} onChange={(e) => onArrayChange('education', idx, { school: e.target.value })} placeholder="School or university" />
                <Input name="field" label="Field" value={edu.field || ''} onChange={(e) => onArrayChange('education', idx, { field: e.target.value })} placeholder="Field of study" />
                <div className="input-row">
                  <div className="input-group">
                    <label className="input-label">Start</label>
                    <input type="month" className="input" value={edu.startDate ? new Date(edu.startDate).toISOString().slice(0, 7) : ''} onChange={(e) => onArrayChange('education', idx, { startDate: e.target.value ? new Date(e.target.value + '-01') : '' })} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">End</label>
                    <input type="month" className="input" value={edu.endDate ? new Date(edu.endDate).toISOString().slice(0, 7) : ''} onChange={(e) => onArrayChange('education', idx, { endDate: e.target.value ? new Date(e.target.value + '-01') : '' })} disabled={!!edu.current} />
                  </div>
                </div>
                <label className="checkbox-label"><input type="checkbox" checked={!!edu.current} onChange={(e) => onArrayChange('education', idx, { current: e.target.checked, endDate: e.target.checked ? '' : (edu.endDate || '') })} /> Currently studying</label>
                <Button type="button" variant="outline" size="small" onClick={() => onRemoveArrayItem('education', idx)}>Remove</Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="small" onClick={() => onAddArrayItem('education', defaultEducation())}>+ Add Education</Button>
          </div>
        </>
      ) : (
        <>
          <Input
            label="Company Name"
            name="companyName"
            value={formData.companyName || ''}
            onChange={onChange}
          />

          <Input
            label="Company Size"
            name="companySize"
            value={formData.companySize || ''}
            onChange={onChange}
            placeholder="e.g., 1-10, 11-50, 51-200, 201-500, 500+"
          />

          <div className="input-group">
            <label className="input-label">Company Description</label>
            <textarea
              name="companyDescription"
              value={formData.companyDescription || ''}
              onChange={onChange}
              className="input input-textarea"
              rows={4}
              placeholder="Describe your company..."
            />
          </div>

          <div className="input-group">
            <label className="input-label">Company Logo URL</label>
            <Input
              name="companyLogo"
              value={formData.companyLogo || ''}
              onChange={onChange}
              placeholder="https://example.com/logo.png"
            />
            <small className="text-muted text-sm mt-1">
              Enter URL or upload file (file upload coming soon)
            </small>
          </div>

          <div className="input-group">
            <label className="input-label">Company Cover Image URL</label>
            <Input
              name="companyCoverImage"
              value={formData.companyCoverImage || ''}
              onChange={onChange}
              placeholder="https://example.com/cover.png"
            />
            <small className="text-muted text-sm mt-1">
              Enter URL or upload file (file upload coming soon)
            </small>
          </div>

          <div className="input-group">
            <label className="input-label">Company Benefits</label>
            <div className="benefits-input">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddBenefit())}
                placeholder="Add a benefit and press Enter (e.g., Health Insurance)"
                className="input"
              />
              <Button type="button" onClick={handleAddBenefit} size="small">
                Add
              </Button>
            </div>
            {formData.companyBenefits && formData.companyBenefits.length > 0 && (
              <div className="benefits-list mt-2">
                {formData.companyBenefits.map((benefit, idx) => (
                  <span key={idx} className="benefit-tag">
                    {benefit}
                    <button
                      type="button"
                      onClick={() => onRemoveArrayItem('companyBenefits', idx)}
                      className="skill-remove"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      <div className="profile-form-actions">
        <Button variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button onClick={onSave} loading={saving}>
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default Profile;
