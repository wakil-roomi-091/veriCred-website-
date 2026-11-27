const mongoose = require("mongoose");

const UniversitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  walletAddress: { type: String, required: true, unique: true, lowercase: true, trim: true },
  accreditationId: { type: String, required: true, unique: true, trim: true },
  officialEmail: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("University", UniversitySchema);
