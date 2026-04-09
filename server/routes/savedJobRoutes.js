const express = require("express");
const {
  saveJob,
  unsaveJob,
  getSavedJobs,
  checkSaved,
} = require("../controllers/savedJobController");
const { protect } = require("../middleware/authMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

// All routes require authentication and job seeker role
router.use(protect);
router.use(authorizeRoles("jobseeker"));

router.post("/:jobId", saveJob);
router.delete("/:jobId", unsaveJob);
router.get("/", getSavedJobs);
router.get("/check/:jobId", checkSaved);

module.exports = router;
