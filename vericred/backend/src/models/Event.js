const mongoose = require("mongoose");

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  code: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  issuerWallet: { type: String, required: true, lowercase: true, trim: true },
  completionDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Event", EventSchema);
