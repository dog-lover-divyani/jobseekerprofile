const mongoose = require("mongoose");

const jobAlertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    keyword: {
      type: String,
    },
    location: {
      type: String,
    },
    jobType: {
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
    isActive: {
      type: Boolean,
      default: true,
    },
    lastNotified: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JobAlert", jobAlertSchema);
