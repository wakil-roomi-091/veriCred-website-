const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  studentId: { type: String, required: true, unique: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  walletAddress: { type: String, required: true, lowercase: true, trim: true },
  registeredBy: { type: String, required: true, lowercase: true, trim: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Student", StudentSchema);
