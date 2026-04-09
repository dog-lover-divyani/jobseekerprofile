const JobAlert = require("../models/JobAlert");
const Job = require("../models/Job");

// CREATE JOB ALERT
exports.createJobAlert = async (req, res) => {
  try {
    const alert = await JobAlert.create({
      ...req.body,
      user: req.user.id,
    });
    res.status(201).json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET USER'S JOB ALERTS
exports.getMyAlerts = async (req, res) => {
  try {
    const alerts = await JobAlert.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE JOB ALERT
exports.updateJobAlert = async (req, res) => {
  try {
    const alert = await JobAlert.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }
    res.json(alert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE JOB ALERT
exports.deleteJobAlert = async (req, res) => {
  try {
    const alert = await JobAlert.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id,
    });
    if (!alert) {
      return res.status(404).json({ message: "Alert not found" });
    }
    res.json({ message: "Alert deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET MATCHING JOBS FOR ALERT
exports.getAlertMatches = async (req, res) => {
  try {
    const alert = await JobAlert.findById(req.params.id);
    if (!alert || alert.user.toString() !== req.user.id) {
      return res.status(404).json({ message: "Alert not found" });
    }

    // Build query clauses safely
    const clauses = [];

    // Only new jobs since lastNotified or alert creation unless ?all=1
    const all = String(req.query.all || "").toLowerCase();
    const includeAll = all === "1" || all === "true";
    const since = includeAll ? null : (alert.lastNotified || alert.createdAt);
    if (since) {
      clauses.push({ createdAt: { $gte: since } });
    }

    if (alert.keyword) {
      clauses.push({
        $or: [
          { title: { $regex: alert.keyword, $options: "i" } },
          { description: { $regex: alert.keyword, $options: "i" } },
        ],
      });
    }
    if (alert.location) {
      clauses.push({ location: alert.location });
    }
    if (alert.jobType) {
      clauses.push({ jobType: alert.jobType });
    }
    if (alert.experienceLevel) {
      clauses.push({ experienceLevel: alert.experienceLevel });
    }

    // Salary range overlap logic
    const min = typeof alert.salaryMin === "number" ? alert.salaryMin : null;
    const max = typeof alert.salaryMax === "number" ? alert.salaryMax : null;
    if (min !== null || max !== null) {
      if (min !== null && max !== null) {
        clauses.push({
          $and: [
            { $or: [{ salaryMin: { $lte: max } }, { salaryMin: { $exists: false } }] },
            { $or: [{ salaryMax: { $gte: min } }, { salaryMax: { $exists: false } }] },
          ],
        });
      } else if (min !== null) {
        clauses.push({ $or: [{ salaryMax: { $gte: min } }, { salaryMax: { $exists: false } }] });
      } else if (max !== null) {
        clauses.push({ $or: [{ salaryMin: { $lte: max } }, { salaryMin: { $exists: false } }] });
      }
    }

    // Exclude jobs already applied by the user
    const Application = require("../models/Application");
    const appliedDocs = await Application.find({ applicant: req.user.id }).select("job").lean();
    const appliedIds = appliedDocs.map((d) => d.job?.toString()).filter(Boolean);
    if (appliedIds.length) {
      clauses.push({ _id: { $nin: appliedIds } });
    }

    const finalQuery = clauses.length ? { $and: clauses } : {};

    const jobs = await Job.find(finalQuery)
      .populate("employer", "name email companyName companyLogo")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
