const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

// Route imports
const authRoutes = require("./routes/authRoutes");
const eventRoutes = require("./routes/eventRoutes");
const studentRoutes = require("./routes/studentRoutes");
const credentialRoutes = require("./routes/credentialRoutes");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Database Connection
connectDB();

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/credentials", credentialRoutes);

// System Health Check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    service: "VeriCred Backend API",
    network: "Base Sepolia (Chain ID: 84532)",
    timestamp: new Date().toISOString(),
  });
});

// Root route
app.get("/", (req, res) => {
  res.send("VeriCred Backend API Operational");
});

// Start Server
app.listen(PORT, () => {
  console.log(`===============================================`);
  console.log(`[VeriCred API Server] running on http://localhost:${PORT}`);
  console.log(`===============================================`);
});
