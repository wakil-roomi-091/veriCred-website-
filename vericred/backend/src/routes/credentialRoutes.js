const express = require("express");
const router = express.Router();
const credentialController = require("../controllers/credentialController");
const authMiddleware = require("../middleware/auth");

router.post("/record-issuance", authMiddleware, credentialController.recordIssuance);
router.post("/record-revocation", authMiddleware, credentialController.recordRevocation);
router.get("/issued", authMiddleware, credentialController.getIssuedCredentials);
router.get("/student/:walletAddress", credentialController.getStudentCredentials);
router.get("/public/:credentialId", credentialController.getPublicMetadata);

module.exports = router;
