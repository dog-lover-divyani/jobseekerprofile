import { useState, useEffect, useContext } from 'react';
import { jobService } from '../../services/api';
import { debounce } from '../../utils/helpers';
import { AuthContext } from '../../context/AuthContext';
import { USER_ROLES } from '../../constants';
import JobCard from '../../components/JobCard/JobCard';
import LoadingSkeleton from '../../components/LoadingSkeleton/LoadingSkeleton';
import Input from '../../components/Input/Input';
import Button from '../../components/Button/Button';
import './Jobs.css';

const Jobs = () => {
  const { user, isAuthenticated } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const [filteredJobs, setFilteredJobs] = useState([]);
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRecommended, setLoadingRecommended] = useState(false);
  const [error, setError] = useState('');
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [jobTypeFilter, setJobTypeFilter] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('');
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [datePosted, setDatePosted] = useState('');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  
  // Get unique locations and job types for filters
  const locations = [...new Set(jobs.map(job => job.location).filter(Boolean))].sort();
  const jobTypes = ['Full-time', 'Part-time', 'Internship', 'Remote'];
  const companiesCount = [...new Set(jobs.map(job => job.employer?._id || job.employer).filter(Boolean))].length;

  // Fetch jobs on component mount
  useEffect(() => {
    fetchJobs();
  }, []);

  // Fetch recommended jobs when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER) {
      fetchRecommendedJobs();
    }
  }, [isAuthenticated, user]);


  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const params = {};
      
      if (searchTerm) params.keyword = searchTerm;
      if (locationFilter) params.location = locationFilter;
      if (jobTypeFilter) params.jobType = jobTypeFilter;
      if (experienceLevel) params.experienceLevel = experienceLevel;
      if (salaryMin) params.salaryMin = salaryMin;
      if (salaryMax) params.salaryMax = salaryMax;
      if (datePosted) params.datePosted = datePosted;
      
      const response = await jobService.getAll(params);
      setJobs(response.data);
      setFilteredJobs(response.data);
    } catch (err) {
      setError('Failed to load jobs. Please try again later.');
      console.error('Error fetching jobs:', err);
    } finally {
      setLoading(false);
    }
  };

  const filterJobs = () => {
    // Server-side filtering is handled in fetchJobs
    // This is just for client-side filtering if needed
    setFilteredJobs(jobs);
  };

  // Refetch jobs when filters change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, locationFilter, jobTypeFilter, experienceLevel, salaryMin, salaryMax, datePosted]);

  // Debounced search handler
  const handleSearchChange = debounce((value) => {
    setSearchTerm(value);
  }, 300);

  const handleClearFilters = () => {
    setSearchTerm('');
    setLocationFilter('');
    setJobTypeFilter('');
    setExperienceLevel('');
    setSalaryMin('');
    setSalaryMax('');
    setDatePosted('');
  };

  const hasActiveFilters = searchTerm || locationFilter || jobTypeFilter || experienceLevel || salaryMin || salaryMax || datePosted;

  const fetchRecommendedJobs = async () => {
    try {
      setLoadingRecommended(true);
      const res = await jobService.getRecommended();
      setRecommendedJobs(res.data);
    } catch (err) {
      // Silently fail - recommendations are optional
    } finally {
      setLoadingRecommended(false);
    }
  };

  return (
    <div className="page jobs-page">
      <div className="container">
        <div className="jobs-header">
          <div>
            <h1 className="section-title">Find Your Dream Job</h1>
            <p className="section-subtitle">
              Discover thousands of opportunities from top companies worldwide
            </p>
            <div className="header-stats">
              <div className="header-stat">
                <span className="stat-number">{filteredJobs.length}</span>
                <span className="stat-text">Jobs</span>
              </div>
              <div className="header-stat">
                <span className="stat-number">{companiesCount}</span>
                <span className="stat-text">Companies</span>
              </div>
              <div className="header-stat">
                <span className="stat-number">{locations.length}</span>
                <span className="stat-text">Locations</span>
              </div>
            </div>
          </div>
        </div>

        {/* Search and Filters Section */}
        <div className="jobs-filters">
          <div className="filters-row">
            <div className="filter-group filter-group-search">
              <Input
                type="text"
                name="search"
                placeholder="Search jobs, companies..."
                onChange={(e) => handleSearchChange(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="filter-group">
              <select
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">All Locations</option>
                {locations.map((location) => (
                  <option key={location} value={location}>
                    {location}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <select
                value={jobTypeFilter}
                onChange={(e) => setJobTypeFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">All Job Types</option>
                {jobTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div className="filter-group">
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="filter-select"
              >
                <option value="">All Experience</option>
                <option value="Entry">Entry Level</option>
                <option value="Mid">Mid Level</option>
                <option value="Senior">Senior Level</option>
              </select>
            </div>
            {hasActiveFilters && (
              <Button
                variant="outline"
                size="small"
                onClick={handleClearFilters}
              >
                Clear Filters
              </Button>
            )}
          </div>
          {showAdvancedFilters && (
            <div className="filters-row-advanced">
              <div className="filter-group">
                <label className="filter-label">Salary Min ($)</label>
                <input
                  type="number"
                  className="filter-select"
                  placeholder="Min salary"
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                />
              </div>
              <div className="filter-group">
                <label className="filter-label">Salary Max ($)</label>
                <input
                  type="number"
                  className="filter-select"
                  placeholder="Max salary"
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(e.target.value)}
                />
              </div>
              <div className="filter-group">
                <label className="filter-label">Date Posted</label>
                <select
                  className="filter-select"
                  value={datePosted}
                  onChange={(e) => setDatePosted(e.target.value)}
                >
                  <option value="">Any Time</option>
                  <option value="24h">Last 24 Hours</option>
                  <option value="week">Last Week</option>
                  <option value="month">Last Month</option>
                </select>
              </div>
              <div className="filter-group">
                <label className="filter-label">Sort By</label>
                <select
                  className="filter-select"
                  onChange={(e) => {
                    const sortBy = e.target.value;
                    let sorted = [...filteredJobs];
                    if (sortBy === 'date') {
                      sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                    } else if (sortBy === 'title') {
                      sorted.sort((a, b) => a.title.localeCompare(b.title));
                    }
                    setFilteredJobs(sorted);
                  }}
                >
                  <option value="">Default</option>
                  <option value="date">Newest First</option>
                  <option value="title">Title A-Z</option>
                </select>
              </div>
            </div>
          )}
          <div className="filters-actions">
            <Button
              variant="outline"
              size="small"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            >
              {showAdvancedFilters ? '▼ Hide' : '▶ Show'} Advanced Filters
            </Button>
          </div>
        </div>

        {/* Results Count */}
        {!loading && (
          <div className="results-count">
            <p>
              {filteredJobs.length} {filteredJobs.length === 1 ? 'job' : 'jobs'} found
              {hasActiveFilters && ' (filtered)'}
            </p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="jobs-grid">
            <LoadingSkeleton type="card" count={6} />
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="error-container">
            <h3>Oops! Something went wrong</h3>
            <p>{error}</p>
            <Button onClick={fetchJobs} variant="primary" className="mt-4">
              Try Again
            </Button>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredJobs.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🔍</div>
            <h3>No jobs found</h3>
            <p>
              {hasActiveFilters
                ? 'Try adjusting your filters to see more results.'
                : 'No job listings available at the moment. Check back later!'}
            </p>
            {hasActiveFilters && (
              <Button onClick={handleClearFilters} variant="primary" className="mt-4">
                Clear All Filters
              </Button>
            )}
          </div>
        )}

        {/* Recommended Jobs Section */}
        {isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER && recommendedJobs.length > 0 && (
          <div className="recommended-section">
            <h2 className="section-title">Recommended for You</h2>
            <p className="section-subtitle">Jobs matching your skills and preferences</p>
            {loadingRecommended ? (
              <div className="jobs-grid">
                <LoadingSkeleton type="card" count={3} />
              </div>
            ) : (
              <div className="jobs-grid">
                {recommendedJobs.slice(0, 6).map((job) => (
                  <JobCard key={job._id} job={job} onInteraction={fetchRecommendedJobs} />
                ))}
              </div>
            )}
          </div>
        )}

        {/* All Jobs Grid */}
        {!loading && !error && filteredJobs.length > 0 && (
          <div className="all-jobs-section">
            {isAuthenticated && user?.role === USER_ROLES.JOB_SEEKER && recommendedJobs.length > 0 && (
              <h2 className="section-title mt-12">All Jobs</h2>
            )}
            <div className="jobs-grid">
              {filteredJobs.map((job) => (
                <JobCard key={job._id} job={job} onInteraction={fetchRecommendedJobs} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;
