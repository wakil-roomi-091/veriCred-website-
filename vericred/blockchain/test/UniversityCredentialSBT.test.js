const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("UniversityCredentialSBT (Soulbound Token)", function () {
  let sbtContract;
  let owner;
  let university;
  let unauthorizedUser;
  let student1;
  let student2;

  beforeEach(async function () {
    [owner, university, unauthorizedUser, student1, student2] = await ethers.getSigners();

    const UniversityCredentialSBT = await ethers.getContractFactory("UniversityCredentialSBT");
    sbtContract = await UniversityCredentialSBT.deploy();
    await sbtContract.waitForDeployment();
  });

  describe("Deployment & Configuration", function () {
    it("should deploy with correct name and symbol", async function () {
      expect(await sbtContract.name()).to.equal("VeriCred University SBT");
      expect(await sbtContract.symbol()).to.equal("VCRED");
    });

    it("should set deployer as contract owner", async function () {
      expect(await sbtContract.owner()).to.equal(owner.address);
    });

    it("should support ERC-5192 interface", async function () {
      // EIP-5192 interfaceId is 0xb45a3c0e
      const interfaceId = "0xb45a3c0e";
      expect(await sbtContract.supportsInterface(interfaceId)).to.be.true;
    });
  });

  describe("Issuer Management", function () {
    it("owner can register an authorized university", async function () {
      await expect(
        sbtContract.connect(owner).registerIssuer(
          university.address,
          "GIKI (Ghulam Ishaq Khan Institute)",
          "admin@giki.edu.pk"
        )
      )
        .to.emit(sbtContract, "IssuerRegistered")
        .withArgs(university.address, "GIKI (Ghulam Ishaq Khan Institute)", "admin@giki.edu.pk", (val) => val > 0);

      const isAuth = await sbtContract.isAuthorizedIssuer(university.address);
      expect(isAuth).to.be.true;

      const issuerData = await sbtContract.authorizedIssuers(university.address);
      expect(issuerData.name).to.equal("GIKI (Ghulam Ishaq Khan Institute)");
      expect(issuerData.officialEmail).to.equal("admin@giki.edu.pk");
      expect(issuerData.isActive).to.be.true;
    });

    it("unauthorized user cannot register an issuer", async function () {
      await expect(
        sbtContract.connect(unauthorizedUser).registerIssuer(
          unauthorizedUser.address,
          "Fake University",
          "scam@fake.edu"
        )
      ).to.be.revertedWithCustomError(sbtContract, "OwnableUnauthorizedAccount");
    });

    it("owner can deactivate an issuer", async function () {
      await sbtContract.connect(owner).registerIssuer(university.address, "GIKI", "admin@giki.edu.pk");
      await expect(sbtContract.connect(owner).deactivateIssuer(university.address))
        .to.emit(sbtContract, "IssuerDeactivated")
        .withArgs(university.address);

      expect(await sbtContract.isAuthorizedIssuer(university.address)).to.be.false;
    });
  });

  describe("Credential Minting & Soulbound Lock", function () {
    beforeEach(async function () {
      await sbtContract.connect(owner).registerIssuer(university.address, "GIKI", "admin@giki.edu.pk");
    });

    it("authorized university can issue an SBT to student", async function () {
      const tx = await sbtContract.connect(university).issueCredential(
        student1.address,
        "CRED-0001",
        "Ahmed Khan",
        "Blockchain Development Workshop"
      );

      // Verify ERC-5192 Locked event emission
      await expect(tx).to.emit(sbtContract, "Locked").withArgs(1);

      // Verify custom CredentialIssued event
      await expect(tx).to.emit(sbtContract, "CredentialIssued");

      // Verify ownership
      expect(await sbtContract.ownerOf(1)).to.equal(student1.address);
      expect(await sbtContract.balanceOf(student1.address)).to.equal(1);

      // Verify ERC-5192 locked view
      expect(await sbtContract.locked(1)).to.be.true;
    });

    it("unauthorized wallet cannot issue credentials", async function () {
      await expect(
        sbtContract.connect(unauthorizedUser).issueCredential(
          student1.address,
          "CRED-0001",
          "Ahmed Khan",
          "Fake Workshop"
        )
      ).to.be.revertedWithCustomError(sbtContract, "ErrIssuerNotActive");
    });

    it("cannot issue duplicate credentialId", async function () {
      await sbtContract.connect(university).issueCredential(
        student1.address,
        "CRED-0001",
        "Ahmed Khan",
        "Blockchain Development Workshop"
      );

      await expect(
        sbtContract.connect(university).issueCredential(
          student2.address,
          "CRED-0001",
          "Bilal Ahmed",
          "Blockchain Development Workshop"
        )
      ).to.be.revertedWithCustomError(sbtContract, "ErrCredentialAlreadyExists");
    });

    it("STRICT SOULBOUND ENFORCEMENT: student cannot transfer the SBT to another wallet", async function () {
      await sbtContract.connect(university).issueCredential(
        student1.address,
        "CRED-0001",
        "Ahmed Khan",
        "Blockchain Development Workshop"
      );

      // Attempt standard transferFrom
      await expect(
        sbtContract.connect(student1).transferFrom(student1.address, student2.address, 1)
      ).to.be.revertedWithCustomError(sbtContract, "ErrSoulboundCannotBeTransferred");

      // Attempt safeTransferFrom
      await expect(
        sbtContract.connect(student1)["safeTransferFrom(address,address,uint256)"](
          student1.address,
          student2.address,
          1
        )
      ).to.be.revertedWithCustomError(sbtContract, "ErrSoulboundCannotBeTransferred");
    });
  });

  describe("Revocation & Public Verification", function () {
    beforeEach(async function () {
      await sbtContract.connect(owner).registerIssuer(university.address, "GIKI", "admin@giki.edu.pk");
      await sbtContract.connect(university).issueCredential(
        student1.address,
        "CRED-0001",
        "Ahmed Khan",
        "Blockchain Development Workshop"
      );
    });

    it("public verification returns VERIFIED for active credential", async function () {
      const result = await sbtContract.verifyCredential("CRED-0001");
      expect(result.isValid).to.be.true;
      expect(result.isRevokedStatus).to.be.false;
      expect(result.studentName).to.equal("Ahmed Khan");
      expect(result.courseName).to.equal("Blockchain Development Workshop");
      expect(result.studentWallet).to.equal(student1.address);
      expect(result.issuer).to.equal(university.address);
    });

    it("issuing university can revoke a credential", async function () {
      await expect(
        sbtContract.connect(university).revokeCredential("CRED-0001", "Plagiarism policy violation")
      )
        .to.emit(sbtContract, "CredentialRevoked")
        .withArgs(1, "CRED-0001", university.address, "Plagiarism policy violation", (ts) => ts > 0);

      expect(await sbtContract.isRevoked("CRED-0001")).to.be.true;

      // Verification now reflects REVOKED
      const result = await sbtContract.verifyCredential("CRED-0001");
      expect(result.isValid).to.be.false;
      expect(result.isRevokedStatus).to.be.true;
      expect(result.revocationReason).to.equal("Plagiarism policy violation");
    });

    it("unauthorized account cannot revoke a credential", async function () {
      await expect(
        sbtContract.connect(unauthorizedUser).revokeCredential("CRED-0001", "Malicious attempt")
      ).to.be.revertedWithCustomError(sbtContract, "ErrUnauthorizedCaller");
    });

    it("cannot revoke an already revoked credential", async function () {
      await sbtContract.connect(university).revokeCredential("CRED-0001", "Initial reason");

      await expect(
        sbtContract.connect(university).revokeCredential("CRED-0001", "Duplicate reason")
      ).to.be.revertedWithCustomError(sbtContract, "ErrAlreadyRevoked");
    });

    it("public verification returns false for non-existent credential", async function () {
      const result = await sbtContract.verifyCredential("NON-EXISTENT-ID");
      expect(result.isValid).to.be.false;
      expect(result.isRevokedStatus).to.be.false;
    });
  });
});
