const Subscriber = require("../models/Subscriber");

exports.addSubscriber = async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: "Please provide a valid email" });
    }

    const existing = await Subscriber.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(200).json({ message: "You're already subscribed!", already: true });
    }

    const doc = await Subscriber.create({ email: email.toLowerCase() });
    return res.status(201).json({ message: "Subscribed successfully!", id: doc._id });
  } catch (err) {
    // Handle duplicate key race condition gracefully
    if (err?.code === 11000) {
      return res.status(200).json({ message: "You're already subscribed!", already: true });
    }
    return res.status(500).json({ message: err.message || "Failed to subscribe" });
  }
};
