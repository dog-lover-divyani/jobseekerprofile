const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["jobseeker", "employer"],
      required: true,
    },
    // Profile fields for both roles
    phone: {
      type: String,
    },
    bio: {
      type: String,
    },
    location: {
      type: String,
    },
    website: {
      type: String,
    },
    // Job seeker: professional / social links
    github: { type: String },
    linkedIn: { type: String },
    portfolio: { type: String },
    twitter: { type: String },
    // Job seeker specific
    skills: [{
      type: String,
    }],
    experience: [{
      title: String,
      company: String,
      startDate: Date,
      endDate: Date,
      current: { type: Boolean, default: false },
      description: String,
    }],
    education: [{
      degree: String,
      school: String,
      field: String,
      startDate: Date,
      endDate: Date,
      current: { type: Boolean, default: false },
    }],
    resume: {
      type: String,
    },
    // Employer specific
    companyName: {
      type: String,
    },
    companyDescription: {
      type: String,
    },
    companySize: {
      type: String,
    },
    companyLogo: {
      type: String,
    },
    companyCoverImage: {
      type: String,
    },
    companyBenefits: [{
      type: String,
    }],
    // Analytics
    profileViews: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
