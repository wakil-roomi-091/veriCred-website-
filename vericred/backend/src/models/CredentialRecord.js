const mongoose = require("mongoose");

const CredentialRecordSchema = new mongoose.Schema({
  credentialId: { type: String, required: true, unique: true, trim: true },
  tokenId: { type: Number, required: true },
  courseName: { type: String, required: true },
  studentName: { type: String, required: true },
  studentWallet: { type: String, required: true, lowercase: true, trim: true },
  issuerWallet: { type: String, required: true, lowercase: true, trim: true },
  transactionHash: { type: String, required: true, trim: true },
  issueDate: { type: Date, default: Date.now },
  isRevoked: { type: Boolean, default: false },
  revocationReason: { type: String, default: "" },
  revocationTxHash: { type: String, default: "" },
});

module.exports = mongoose.model("CredentialRecord", CredentialRecordSchema);
