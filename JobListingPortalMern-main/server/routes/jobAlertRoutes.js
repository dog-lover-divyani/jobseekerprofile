const express = require("express");
const {
  createJobAlert,
  getMyAlerts,
  updateJobAlert,
  deleteJobAlert,
  getAlertMatches,
} = require("../controllers/jobAlertController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// All routes require authentication and job seeker role
router.use(protect);
router.use(authorizeRoles("jobseeker"));

router.post("/", createJobAlert);
router.get("/", getMyAlerts);
router.get("/:id/matches", getAlertMatches);
router.put("/:id", updateJobAlert);
router.delete("/:id", deleteJobAlert);

module.exports = router;
