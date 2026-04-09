const express = require("express");
const {
  getProfileAnalytics,
  getJobAnalytics,
  incrementProfileViews,
} = require("../controllers/analyticsController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// Profile analytics (job seekers)
router.get("/profile", protect, authorizeRoles("jobseeker"), getProfileAnalytics);

// Job analytics (employers)
router.get("/jobs", protect, authorizeRoles("employer"), getJobAnalytics);

// Increment profile views (public but rate-limited in production)
router.post("/profile/:id/view", incrementProfileViews);

module.exports = router;
