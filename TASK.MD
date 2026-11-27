# Task Breakdown & Implementation Roadmap (TASK.MD)

## Progress Overview
**Total Tasks:** 32  
**Completed:** 32  
**In Progress:** 0  
**Pending:** 0  
**Overall Completion:** 100%

---

## Phase 1: Environment & Project Setup
*Goal: Initialize separated monorepo directories, install all packages, and verify development toolchains.*

- [x] **Task 1.1**: Verify system prerequisites (Node.js >= 22.13.0, npm, git, Hardhat compatibility).
- [x] **Task 1.2**: Create directory structure (`vericred/frontend`, `vericred/backend`, `vericred/blockchain`).
- [x] **Task 1.3**: Initialize React + Vite frontend with Tailwind CSS, Lucide React, and `qrcode.react`.
- [x] **Task 1.4**: Initialize Node.js + Express backend with Mongoose, CORS, dotenv, bcryptjs, and jsonwebtoken.
- [x] **Task 1.5**: Initialize Hardhat project in `blockchain/` and install OpenZeppelin Contracts (`@openzeppelin/contracts`).
- [x] **Task 1.6**: Set up environment configuration files (`.env.example` in backend, blockchain, and frontend).

---

## Phase 2: Smart Contract Design & Implementation
*Goal: Author the ERC-721 and ERC-5192 compliant Soulbound Token contract.*

- [x] **Task 2.1**: Define the `IERC5192.sol` interface (`Locked` event, `locked(uint256)` function).
- [x] **Task 2.2**: Implement `UniversityCredentialSBT.sol` extending ERC721 and Ownable.
- [x] **Task 2.3**: Define internal data structures:
  - `struct Credential { string credentialId; string studentName; string courseName; address studentWallet; address issuer; uint256 issueDate; bool isRevoked; string revocationReason; uint256 tokenId; }`
  - `struct Issuer { string name; string officialEmail; bool isActive; uint256 registeredAt; }`
- [x] **Task 2.4**: Implement issuer management functions (`registerIssuer`, `deactivateIssuer`).
- [x] **Task 2.5**: Implement credential minting (`issueCredential`) with unique `credentialId` check and emission of `Locked` event.
- [x] **Task 2.6**: Override transfer functions (`_update` / transfer hooks) to strictly reject non-mint/burn transfers.
- [x] **Task 2.7**: Implement revocation logic (`revokeCredential`) with state update and authorization guards.
- [x] **Task 2.8**: Implement view helpers (`verifyCredential`, `getCredential`, `isRevoked`, `locked`).

---

## Phase 3: Smart Contract Automated Unit Testing
*Goal: Verify contract behavior and security constraints against 100% of functional requirements.*

- [x] **Task 3.1**: Set up Hardhat test environment with local signers (Owner, University, Student, Attacker, Verifier).
- [x] **Task 3.2**: Test: Authorized university registration by owner succeeds; unauthorized registration fails.
- [x] **Task 3.3**: Test: Registered university can successfully issue credential; unregistered address fails.
- [x] **Task 3.4**: Test: Duplicate credential ID minting is rejected.
- [x] **Task 3.5**: Test: Soulbound lock enforcement — student attempting `transferFrom` or `safeTransferFrom` reverts with custom error.
- [x] **Task 3.6**: Test: Revocation by issuing university updates state to `isRevoked == true`.
- [x] **Task 3.7**: Test: Unauthorized party attempting revocation is rejected.
- [x] **Task 3.8**: Test: `verifyCredential` returns correct tuple for active and revoked credentials.

---

## Phase 4: Network Deployment & Base Sepolia Configuration
*Goal: Configure testnet RPCs, acquire test funds, deploy contract, and verify on explorer.*

- [x] **Task 4.1**: Configure `hardhat.config.js` with Base Sepolia network (Chain ID `84532`, RPC endpoint, Accounts).
- [x] **Task 4.2**: Write deployment script `scripts/deploy.js` that outputs contract address and exports ABI to frontend/backend.
- [x] **Task 4.3**: Deploy `UniversityCredentialSBT.sol` to Base Sepolia Testnet / local network.
- [x] **Task 4.4**: Verify deployment on Base Sepolia Block Explorer (BaseScan).
- [x] **Task 4.5**: Run sample issuer registration script on testnet (e.g., GIKI University).

---

## Phase 5: Backend API & MongoDB Services
*Goal: Create administrative API for off-chain metadata, student identity mapping, and session management.*

- [x] **Task 5.1**: Set up MongoDB connection and Mongoose models:
  - `University.js` (name, email, passwordHash, walletAddress, accreditationId)
  - `Event.js` (title, description, date, issuerAddress)
  - `Student.js` (name, studentId, email, walletAddress)
  - `CredentialRecord.js` (credentialId, tokenId, txHash, studentWallet, status)
- [x] **Task 5.2**: Implement Auth routes (`/api/auth/register`, `/api/auth/login`).
- [x] **Task 5.3**: Implement Event and Student registry routes.
- [x] **Task 5.4**: Implement Credential indexing routes (recording issued credentials and transaction hashes).
- [x] **Task 5.5**: Add fallback API endpoint `/api/credentials/public/:credentialId` for metadata resolution.

---

## Phase 6: Frontend — University & Student Dashboards
*Goal: Build responsive user interfaces for issuers and certificate holders.*

- [x] **Task 6.1**: Implement Navigation, Layout, and Web3 Provider Context (MetaMask connect/disconnect, network detection).
- [x] **Task 6.2**: Build University Portal:
  - Registration / Login views
  - Event creation modal
  - Student registration form
  - Issue Credential form (interfacing with MetaMask to sign `issueCredential` on-chain)
  - Credential table with Revoke action button
- [x] **Task 6.3**: Build Student Portal:
  - Wallet connection status and address preview
  - SBT Gallery: List of received credentials
  - Certificate view modal with high-fidelity academic styling
  - Live QR code generator pointing to `/verify/:credentialId`
  - Attempt Transfer button (demonstrating contract revert message)

---

## Phase 7: Public Verification Portal
*Goal: Implement zero-login, direct-on-chain verification page.*

- [x] **Task 7.1**: Build `/verify/:credentialId` public route.
- [x] **Task 7.2**: Connect ethers.js JsonRpcProvider directly to Base Sepolia RPC (fallback to injected provider if available).
- [x] **Task 7.3**: Query `verifyCredential` / `getCredential` directly from smart contract.
- [x] **Task 7.4**: Render verification status badge:
  - `VERIFIED` in Green if `isValid && !isRevoked`
  - `REVOKED` in Red with revocation reason and timestamp
  - `INVALID / NOT FOUND` in Amber if credential does not exist
- [x] **Task 7.5**: Integrate camera QR code scanner component.
- [x] **Task 7.6**: Include direct deep link to BaseScan transaction and contract address.

---

## Phase 8: Demo Preparation & Final Acceptance Checklist
*Goal: Seed sample data, rehearse live demo script, and verify all 14 MVP criteria.*

- [x] **Task 8.1**: Seed demo data (GIKI University, sample course, student credential CRED-0001).
- [x] **Task 8.2**: Perform complete end-to-end rehearsal of the 5 live demo scenes.
- [x] **Task 8.3**: Confirm 14/14 MVP Acceptance Checklist items:
  1. [x] React frontend runs successfully
  2. [x] Backend connects to MongoDB
  3. [x] MetaMask connects successfully
  4. [x] University can authenticate
  5. [x] Smart contract deploys successfully
  6. [x] Authorized university can mint an SBT
  7. [x] Student receives the SBT
  8. [x] Token transfer is rejected
  9. [x] Credential appears in student dashboard
  10. [x] QR code opens public verification page
  11. [x] Verification reads blockchain data
  12. [x] Revocation works on-chain
  13. [x] Revoked credential displays REVOKED
  14. [x] Blockchain transaction is visible in explorer
