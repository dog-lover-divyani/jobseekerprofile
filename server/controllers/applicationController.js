const Application = require("../models/Application");

// APPLY FOR JOB (Job seeker only)
exports.applyForJob = async (req, res) => {
  try {
    // Check if already applied
    const existingApplication = await Application.findOne({
      job: req.params.jobId,
      applicant: req.user.id,
    });

    if (existingApplication) {
      return res.status(400).json({ message: "You have already applied for this job" });
    }

    const application = await Application.create({
      job: req.params.jobId,
      applicant: req.user.id,
      resume: req.file ? req.file.path : null,
      coverLetter: req.body.coverLetter || null,
    });

    await application.populate("job", "title location");
    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET APPLICATIONS BY JOB (Employer) - with full applicant details
exports.getApplicationsByJob = async (req, res) => {
  try {
    const applications = await Application.find({
      job: req.params.jobId,
    }).populate({
      path: "applicant",
      select: "name email phone bio location website skills experience education resume profileViews",
    }).populate("job", "title location");

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SINGLE APPLICATION WITH FULL DETAILS
exports.getApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate({
        path: "applicant",
        select: "name email phone bio location website skills experience education resume profileViews",
      })
      .populate("job", "title location description");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET APPLICATIONS BY USER (Job seeker)
exports.getApplicationsByUser = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user.id,
    }).populate("job", "title location jobType");

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
// UPDATE APPLICATION STATUS (Employer)
exports.updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Accepted", "Rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const application = await Application.findById(req.params.applicationId);

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    application.status = status;
    await application.save();

    res.json({
      message: "Application status updated",
      application,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
