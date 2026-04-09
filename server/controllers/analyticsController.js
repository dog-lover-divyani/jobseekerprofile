const Job = require("../models/Job");
const Application = require("../models/Application");
const User = require("../models/User");

// GET PROFILE ANALYTICS (Job Seeker)
exports.getProfileAnalytics = async (req, res) => {
  try {
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({ message: "Only job seekers can view profile analytics" });
    }

    const user = await User.findById(req.user.id);
    const applications = await Application.find({ applicant: req.user.id });
    
    const stats = {
      profileViews: user.profileViews || 0,
      totalApplications: applications.length,
      acceptedApplications: applications.filter(app => app.status === "Accepted").length,
      rejectedApplications: applications.filter(app => app.status === "Rejected").length,
      pendingApplications: applications.filter(app => app.status === "Applied").length,
      successRate: applications.length > 0 
        ? ((applications.filter(app => app.status === "Accepted").length / applications.length) * 100).toFixed(1)
        : 0,
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET JOB ANALYTICS (Employer)
exports.getJobAnalytics = async (req, res) => {
  try {
    if (req.user.role !== "employer") {
      return res.status(403).json({ message: "Only employers can view job analytics" });
    }

    const jobs = await Job.find({ employer: req.user.id });
    const jobIds = jobs.map(job => job._id);
    const applications = await Application.find({ job: { $in: jobIds } });

    const totalViews = jobs.reduce((sum, job) => sum + (job.views || 0), 0);
    const totalApplications = applications.length;
    const acceptedApplications = applications.filter(app => app.status === "Accepted").length;
    const rejectedApplications = applications.filter(app => app.status === "Rejected").length;
    const pendingApplications = applications.filter(app => app.status === "Applied").length;

    const jobStats = jobs.map(job => {
      const jobApplications = applications.filter(app => app.job.toString() === job._id.toString());
      return {
        jobId: job._id,
        title: job.title,
        views: job.views || 0,
        applications: jobApplications.length,
        applicationRate: job.views > 0 ? ((jobApplications.length / job.views) * 100).toFixed(1) : 0,
      };
    });

    const stats = {
      totalJobs: jobs.length,
      totalViews: totalViews,
      totalApplications: totalApplications,
      acceptedApplications: acceptedApplications,
      rejectedApplications: rejectedApplications,
      pendingApplications: pendingApplications,
      averageViewsPerJob: jobs.length > 0 ? (totalViews / jobs.length).toFixed(1) : 0,
      averageApplicationsPerJob: jobs.length > 0 ? (totalApplications / jobs.length).toFixed(1) : 0,
      jobStats: jobStats,
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// INCREMENT PROFILE VIEWS
exports.incrementProfileViews = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    user.profileViews = (user.profileViews || 0) + 1;
    await user.save();
    res.json({ views: user.profileViews });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
