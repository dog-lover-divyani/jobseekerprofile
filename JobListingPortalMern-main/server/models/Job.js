const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    qualifications: {
      type: String,
    },
    responsibilities: {
      type: String,
    },
    location: {
      type: String,
      required: true,
    },
    salaryRange: {
      type: String,
    },
    salaryMin: {
      type: Number,
    },
    salaryMax: {
      type: Number,
    },
    experienceLevel: {
      type: String,
      enum: ["Entry", "Mid", "Senior", ""],
    },
    jobType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Remote"],
      required: true,
    },
    views: {
      type: Number,
      default: 0,
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
