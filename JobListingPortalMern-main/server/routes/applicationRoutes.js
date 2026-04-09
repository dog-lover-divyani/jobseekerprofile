const express = require("express");
const {
  applyForJob,
  getApplicationsByJob,
  getApplicationsByUser,
  getApplicationById,
  updateApplicationStatus,
} = require("../controllers/applicationController");

const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");
const upload = require("../middleware/uploadMiddleware");



const router = express.Router();

// Job seeker applies
router.post(
  "/apply/:jobId",
  protect,
  authorizeRoles("jobseeker"),
  upload.single("resume"),
  applyForJob
);


// Employer views applicants (must be before /:id)
router.get(
  "/job/:jobId",
  protect,
  authorizeRoles("employer"),
  getApplicationsByJob
);

// Job seeker views applied jobs (must be before /:id so "my" is not matched as id)
router.get(
  "/my",
  protect,
  authorizeRoles("jobseeker"),
  getApplicationsByUser
);

// Get single application with full details (keep last among GETs)
router.get(
  "/:id",
  protect,
  getApplicationById
);
router.put(
  "/status/:applicationId",
  protect,
  authorizeRoles("employer"),
  updateApplicationStatus
);


module.exports = router;
