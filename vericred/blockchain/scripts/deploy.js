const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("----------------------------------------------------");
  console.log("Deploying UniversityCredentialSBT to network:", hre.network.name);

  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer address:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("Deployer balance:", hre.ethers.formatEther(balance), "ETH");

  const UniversityCredentialSBT = await hre.ethers.getContractFactory("UniversityCredentialSBT");
  const sbtContract = await UniversityCredentialSBT.deploy();
  await sbtContract.waitForDeployment();

  const contractAddress = await sbtContract.getAddress();
  console.log("----------------------------------------------------");
  console.log(">>> UniversityCredentialSBT deployed at:", contractAddress);
  console.log("----------------------------------------------------");

  // Export ABI and deployment info to frontend and backend
  const artifact = await hre.artifacts.readArtifact("UniversityCredentialSBT");
  const deploymentData = {
    address: contractAddress,
    network: hre.network.name,
    chainId: hre.network.config.chainId || 31337,
    abi: artifact.abi,
    deployedAt: new Date().toISOString(),
  };

  const frontendContractsDir = path.join(__dirname, "../../frontend/src/contracts");
  const backendContractsDir = path.join(__dirname, "../../backend/src/contracts");

  if (!fs.existsSync(frontendContractsDir)) {
    fs.mkdirSync(frontendContractsDir, { recursive: true });
  }
  if (!fs.existsSync(backendContractsDir)) {
    fs.mkdirSync(backendContractsDir, { recursive: true });
  }

  fs.writeFileSync(
    path.join(frontendContractsDir, "UniversityCredentialSBT.json"),
    JSON.stringify(deploymentData, null, 2)
  );
  fs.writeFileSync(
    path.join(backendContractsDir, "UniversityCredentialSBT.json"),
    JSON.stringify(deploymentData, null, 2)
  );

  console.log("ABI and deployment metadata successfully exported to frontend and backend.");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Deployment failed:", error);
    process.exit(1);
  });
