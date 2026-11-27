const express = require("express");
const router = express.Router();
const studentController = require("../controllers/studentController");
const authMiddleware = require("../middleware/auth");

router.post("/", authMiddleware, studentController.registerStudent);
router.get("/", authMiddleware, studentController.getStudents);

module.exports = router;
