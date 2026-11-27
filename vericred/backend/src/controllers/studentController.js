const Student = require("../models/Student");

exports.registerStudent = async (req, res) => {
  try {
    const { name, studentId, email, walletAddress } = req.body;
    if (!name || !studentId || !email || !walletAddress) {
      return res.status(400).json({ success: false, message: "All student fields are required" });
    }

    const existing = await Student.findOne({
      $or: [{ studentId }, { walletAddress: walletAddress.toLowerCase() }],
    });

    if (existing) {
      return res.status(400).json({ success: false, message: "Student already registered with this ID or wallet address" });
    }

    const student = await Student.create({
      name,
      studentId,
      email: email.toLowerCase(),
      walletAddress: walletAddress.toLowerCase(),
      registeredBy: req.user.walletAddress.toLowerCase(),
    });

    res.status(201).json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStudents = async (req, res) => {
  try {
    const students = await Student.find({ registeredBy: req.user.walletAddress.toLowerCase() }).sort({ createdAt: -1 });
    res.json({ success: true, students });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
