const mongoose = require("mongoose");

const subscriberSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  },
  { timestamps: true }
);

subscriberSchema.index({ email: 1 }, { unique: true });

module.exports = mongoose.model("Subscriber", subscriberSchema);
