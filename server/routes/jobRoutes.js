const express = require("express");
const {
  createJob,
  getJobs,
  getJobById,
  getMyJobs,
  updateJob,
  deleteJob,
  getRecommendedJobs,
} = require("../controllers/jobController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// Public routes
router.get("/", getJobs);
router.get("/recommended", protect, authorizeRoles("jobseeker"), getRecommendedJobs);
// Employer's jobs (must be before /:id)
router.get("/my", protect, authorizeRoles("employer"), getMyJobs);
router.get("/:id", getJobById);

// Employer-only routes
router.post("/", protect, authorizeRoles("employer"), createJob);
router.put("/:id", protect, authorizeRoles("employer"), updateJob);
router.delete("/:id", protect, authorizeRoles("employer"), deleteJob);

module.exports = router;
