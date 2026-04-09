const express = require("express");
const { addSubscriber } = require("../controllers/subscriberController");

const router = express.Router();

// Public endpoint to subscribe
router.post("/", addSubscriber);

module.exports = router;
