const express = require("express");
const {
  getProfile,
  updateProfile,
  getUserById,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Protected routes
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

// Public route (for viewing other users' profiles)
router.get("/:id", getUserById);

module.exports = router;
