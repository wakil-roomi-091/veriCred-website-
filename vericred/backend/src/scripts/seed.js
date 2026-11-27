const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config({ path: path.join(__dirname, "../../.env") });

const University = require("../models/University");
const Event = require("../models/Event");
const Student = require("../models/Student");
const CredentialRecord = require("../models/CredentialRecord");

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/vericred");
    console.log("[Seed] Connected to MongoDB.");

    // Clean existing seed collections
    await University.deleteMany({});
    await Event.deleteMany({});
    await Student.deleteMany({});
    await CredentialRecord.deleteMany({});

    // 1. Create Demo University (GIKI)
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash("Password123!", salt);

    const giki = await University.create({
      name: "GIKI (Ghulam Ishaq Khan Institute)",
      walletAddress: "0xf39fd6e51aad88f6f4ce6ab8827279cfffb92266", // Default local signer or admin
      accreditationId: "ACCR-GIKI-2026",
      officialEmail: "admin@giki.edu.pk",
      passwordHash,
    });
    console.log(`[Seed] Created University: ${giki.name}`);

    // 2. Create Demo Event / Course
    const course = await Event.create({
      title: "Blockchain Development Workshop",
      code: "BC-101",
      description: "Hands-on EVM and Soulbound Token engineering course",
      issuerWallet: giki.walletAddress,
      completionDate: new Date("2026-11-26"),
    });
    console.log(`[Seed] Created Event: ${course.title}`);

    // 3. Create Demo Student
    const student = await Student.create({
      name: "Ahmed Khan",
      studentId: "GIKI-BC-2026-001",
      email: "ahmed.khan@student.giki.edu.pk",
      walletAddress: "0x70997970c51812dc3a010c7d01b50e0d17dc79c8",
      registeredBy: giki.walletAddress,
    });
    console.log(`[Seed] Created Student: ${student.name}`);

    // 4. Create Initial Sample Credential Record
    const credential = await CredentialRecord.create({
      credentialId: "CRED-0001",
      tokenId: 1,
      courseName: course.title,
      studentName: student.name,
      studentWallet: student.walletAddress,
      issuerWallet: giki.walletAddress,
      transactionHash: "0x89abcdef0123456789abcdef0123456789abcdef0123456789abcdef01234567",
      issueDate: new Date("2026-11-26"),
      isRevoked: false,
    });
    console.log(`[Seed] Created Credential Record: ${credential.credentialId}`);

    console.log("[Seed] Seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("[Seed Error]", error);
    process.exit(1);
  }
};

seedDatabase();
