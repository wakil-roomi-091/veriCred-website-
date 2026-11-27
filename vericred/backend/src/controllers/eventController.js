const Event = require("../models/Event");

exports.createEvent = async (req, res) => {
  try {
    const { title, code, description, completionDate } = req.body;
    if (!title || !code || !completionDate) {
      return res.status(400).json({ success: false, message: "Title, code, and completion date are required" });
    }

    const event = await Event.create({
      title,
      code,
      description: description || "",
      issuerWallet: req.user.walletAddress.toLowerCase(),
      completionDate: new Date(completionDate),
    });

    res.status(201).json({ success: true, event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getEvents = async (req, res) => {
  try {
    const events = await Event.find({ issuerWallet: req.user.walletAddress.toLowerCase() }).sort({ createdAt: -1 });
    res.json({ success: true, events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
