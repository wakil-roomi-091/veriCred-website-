const CredentialRecord = require("../models/CredentialRecord");

// Index newly minted credential
exports.recordIssuance = async (req, res) => {
  try {
    const { credentialId, tokenId, courseName, studentName, studentWallet, transactionHash } = req.body;

    if (!credentialId || tokenId === undefined || !courseName || !studentName || !studentWallet || !transactionHash) {
      return res.status(400).json({ success: false, message: "Missing required credential parameters" });
    }

    const record = await CredentialRecord.create({
      credentialId,
      tokenId,
      courseName,
      studentName,
      studentWallet: studentWallet.toLowerCase(),
      issuerWallet: req.user.walletAddress.toLowerCase(),
      transactionHash,
      issueDate: new Date(),
    });

    res.status(201).json({ success: true, record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Record on-chain revocation in database index
exports.recordRevocation = async (req, res) => {
  try {
    const { credentialId, reason, transactionHash } = req.body;
    if (!credentialId) {
      return res.status(400).json({ success: false, message: "Credential ID is required" });
    }

    const record = await CredentialRecord.findOneAndUpdate(
      { credentialId },
      {
        isRevoked: true,
        revocationReason: reason || "Revoked by issuer",
        revocationTxHash: transactionHash || "",
      },
      { new: true }
    );

    if (!record) {
      return res.status(404).json({ success: false, message: "Credential not found in database cache" });
    }

    res.json({ success: true, record });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// List credentials issued by this university
exports.getIssuedCredentials = async (req, res) => {
  try {
    const credentials = await CredentialRecord.find({
      issuerWallet: req.user.walletAddress.toLowerCase(),
    }).sort({ issueDate: -1 });

    res.json({ success: true, credentials });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// List credentials received by a student's wallet
exports.getStudentCredentials = async (req, res) => {
  try {
    const { walletAddress } = req.params;
    if (!walletAddress) {
      return res.status(400).json({ success: false, message: "Wallet address is required" });
    }

    const credentials = await CredentialRecord.find({
      studentWallet: walletAddress.toLowerCase(),
    }).sort({ issueDate: -1 });

    res.json({ success: true, credentials });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Public fallback metadata lookup (Notice: Smart contract remains single source of truth for validity)
exports.getPublicMetadata = async (req, res) => {
  try {
    const { credentialId } = req.params;
    const credential = await CredentialRecord.findOne({ credentialId });

    if (!credential) {
      return res.status(404).json({ success: false, message: "Credential not found in index" });
    }

    res.json({ success: true, credential });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
