import { Link } from 'react-router-dom';
import { formatDate } from '../../utils/helpers';
import { ROUTES, APPLICATION_STATUS } from '../../constants';
import Card from '../Card/Card';
import './ApplicationCard.css';

const ApplicationCard = ({ application }) => {
  const job = application.job;
  const status = application.status;

  if (!job) return null;

  const getStatusClass = () => {
    if (status === APPLICATION_STATUS.ACCEPTED) return 'status-accepted';
    if (status === APPLICATION_STATUS.REJECTED) return 'status-rejected';
    return 'status-applied';
  };

  const getStatusText = () => {
    if (status === APPLICATION_STATUS.ACCEPTED) return 'Accepted';
    if (status === APPLICATION_STATUS.REJECTED) return 'Rejected';
    return 'Applied';
  };

  const jobDetailPath = ROUTES.JOB_DETAILS.replace(':id', job._id);

  return (
    <Card className="application-card">
      <div className="application-header">
        <div className="application-job-info">
          <Link to={jobDetailPath} className="application-job-title">
            {job.title}
          </Link>
          <p className="application-job-meta">
            {job.location}
            {job.jobType && ` · ${job.jobType}`}
            {' · Applied '}{formatDate(application.createdAt)}
          </p>
        </div>
        <span className={`application-status ${getStatusClass()}`}>
          {getStatusText()}
        </span>
      </div>
    </Card>
  );
};

export default ApplicationCard;
