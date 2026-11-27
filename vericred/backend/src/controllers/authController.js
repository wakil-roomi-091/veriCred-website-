const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const University = require("../models/University");

exports.register = async (req, res) => {
  try {
    const { name, walletAddress, accreditationId, officialEmail, password } = req.body;

    if (!name || !walletAddress || !accreditationId || !officialEmail || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" });
    }

    const existing = await University.findOne({
      $or: [
        { walletAddress: walletAddress.toLowerCase() },
        { officialEmail: officialEmail.toLowerCase() },
        { accreditationId },
      ],
    });

    if (existing) {
      return res.status(400).json({ success: false, message: "University already registered with this wallet, email, or accreditation ID" });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    const university = await University.create({
      name,
      walletAddress: walletAddress.toLowerCase(),
      accreditationId,
      officialEmail: officialEmail.toLowerCase(),
      passwordHash,
    });

    const token = jwt.sign(
      { id: university._id, walletAddress: university.walletAddress, name: university.name },
      process.env.JWT_SECRET || "vericred_jwt_secret_dev_demo_key",
      { expiresIn: "7d" }
    );

    res.status(201).json({
      success: true,
      token,
      university: {
        id: university._id,
        name: university.name,
        walletAddress: university.walletAddress,
        officialEmail: university.officialEmail,
        accreditationId: university.accreditationId,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { officialEmail, password } = req.body;
    if (!officialEmail || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const university = await University.findOne({ officialEmail: officialEmail.toLowerCase() });
    if (!university) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const isMatch = await bcrypt.compare(password, university.passwordHash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: university._id, walletAddress: university.walletAddress, name: university.name },
      process.env.JWT_SECRET || "vericred_jwt_secret_dev_demo_key",
      { expiresIn: "7d" }
    );

    res.json({
      success: true,
      token,
      university: {
        id: university._id,
        name: university.name,
        walletAddress: university.walletAddress,
        officialEmail: university.officialEmail,
        accreditationId: university.accreditationId,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const university = await University.findById(req.user.id).select("-passwordHash");
    if (!university) {
      return res.status(404).json({ success: false, message: "University not found" });
    }
    res.json({ success: true, university });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
