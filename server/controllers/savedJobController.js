const SavedJob = require("../models/SavedJob");
const Job = require("../models/Job");

// SAVE JOB
exports.saveJob = async (req, res) => {
  try {
    const savedJob = await SavedJob.create({
      user: req.user.id,
      job: req.params.jobId,
    });
    await savedJob.populate("job", "title location jobType salaryRange employer");
    res.status(201).json(savedJob);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: "Job already saved" });
    }
    res.status(500).json({ message: error.message });
  }
};

// UNSAVE JOB
exports.unsaveJob = async (req, res) => {
  try {
    await SavedJob.findOneAndDelete({
      user: req.user.id,
      job: req.params.jobId,
    });
    res.json({ message: "Job unsaved successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET SAVED JOBS
exports.getSavedJobs = async (req, res) => {
  try {
    const savedJobs = await SavedJob.find({ user: req.user.id })
      .populate({
        path: "job",
        populate: {
          path: "employer",
          select: "name companyName",
        },
      })
      .sort({ createdAt: -1 });
    res.json(savedJobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CHECK IF JOB IS SAVED
exports.checkSaved = async (req, res) => {
  try {
    const savedJob = await SavedJob.findOne({
      user: req.user.id,
      job: req.params.jobId,
    });
    res.json({ isSaved: !!savedJob });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
