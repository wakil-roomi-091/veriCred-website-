# VeriCred — Verifiable University & Event Credentials (Soulbound Tokens)

**VeriCred** is a decentralized academic credential issuance and verification platform built on **Base Sepolia (EVM)** using **ERC-5192 Minimal Soulbound Tokens (SBTs)**. It enables universities and event organizers to issue tamper-proof, non-transferable digital certificates directly to student wallets, while allowing employers and third parties to verify authenticity in real time via QR code without requiring an account or crypto wallet.

---

## Problem Statement

- **Credential Fraud**: Traditional paper diplomas and PDF certificates can be trivially forged or altered using basic editing tools.
- **Slow Verification**: Employers and background-check agencies often wait days or weeks for manual registrar confirmation.
- **Flaws in Standard NFTs**: Standard ERC-721 tokens are transferable and can be sold or traded on secondary marketplaces, making them unsuitable for personal academic achievements.

## The VeriCred Solution

1. **Authorized Issuance**: Only registered, owner-approved educational institutions can mint credentials on-chain via `UniversityCredentialSBT.sol`.
2. **Soulbound Binding (ERC-5192)**: Every minted credential emits `Locked(tokenId)` and overrides OpenZeppelin's `_update` hook to strictly revert any peer-to-peer transfer attempt.
3. **Zero-Friction Public Verification**: Employers scan a certificate's QR code or enter a Credential ID (`/verify/:credentialId`). The portal queries the smart contract directly via public JSON-RPC (with zero login or wallet required).
4. **On-Chain Revocation with Audit Trail**: Invalid or fraudulent certificates can be revoked on-chain (`revokeCredential`) without burning the token, preserving an immutable historical audit trail.
5. **Privacy-First Architecture**: Zero sensitive PII (national IDs, phone numbers, private transcripts) is ever stored on the blockchain.

---

## System Architecture

```mermaid
flowchart TB
    subgraph Client ["Frontend Client (React + Vite + Tailwind)"]
        U["University Portal (/university)"]
        S["Student Portal (/student)"]
        V["Public Verification (/verify/:id)"]
    end

    subgraph API ["Backend API (Node.js + Express + MongoDB)"]
        Auth["JWT Institutional Auth"]
        Registry["Student-Wallet & Course Registry"]
        Cache["Credential Index Cache"]
    end

    subgraph Chain ["Blockchain Layer (Base Sepolia - Chain ID 84532)"]
        Contract["UniversityCredentialSBT.sol (ERC-721 + ERC-5192)"]
    end

    U -->|Authenticate & Manage| Auth
    U -->|Sign & Mint / Revoke via MetaMask| Contract
    S -->|View SBTs & Test Soulbound Lock| Contract
    V -->|Direct Read-Only RPC Query| Contract
    API --> Cache
```

---

## Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Smart Contracts** | Solidity `^0.8.24`, OpenZeppelin Contracts v5 (`ERC721`, `Ownable`), EIP-5192 (`IERC5192`) |
| **Blockchain Tooling** | Hardhat, Ethers.js v6, Base Sepolia Testnet (`Chain ID: 84532`) |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Lucide Icons, `qrcode.react` |
| **Backend** | Node.js, Express.js, Mongoose (MongoDB), JWT, `bcryptjs` |

---

## Project Structure

```text
.
├── vericred/
│   ├── blockchain/                  # Hardhat smart contracts, tests & deploy scripts
│   │   ├── contracts/
│   │   │   ├── IERC5192.sol
│   │   │   └── UniversityCredentialSBT.sol
│   │   ├── scripts/deploy.js        # Deploys & exports ABI to frontend/backend
│   │   ├── test/UniversityCredentialSBT.test.js
│   │   └── hardhat.config.js
│   ├── backend/                     # Node.js + Express + MongoDB API
│   │   ├── src/
│   │   │   ├── config/db.js
│   │   │   ├── controllers/
│   │   │   ├── middleware/auth.js
│   │   │   ├── models/
│   │   │   ├── routes/
│   │   │   ├── scripts/seed.js      # Seeds GIKI demo data & CRED-0001
│   │   │   └── server.js
│   │   └── .env.example
│   └── frontend/                    # React + Vite web application
│       ├── src/
│       │   ├── components/Navbar.jsx
│       │   ├── context/Web3Context.jsx
│       │   ├── pages/
│       │   │   ├── Landing.jsx
│       │   │   ├── UniversityDashboard.jsx
│       │   │   ├── StudentDashboard.jsx
│       │   │   └── PublicVerification.jsx
│       │   └── services/api.js
│       └── .env.example
├── ARCHITECTURE.MD
├── DESING.MD
├── MEMORY.MD
├── PRD.MD
├── PROJECT.MD
├── RULES.MD
└── TASK.MD
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 22.13.0`
- **MongoDB** running locally (`mongodb://127.0.0.1:27017/vericred`) or a MongoDB Atlas URI
- **MetaMask** browser extension (for University minting and Student wallet views)

### 1. Smart Contracts (`vericred/blockchain`)
```bash
cd vericred/blockchain
npm install
cp .env.example .env
npx hardhat compile
npx hardhat test
```
To deploy to **Base Sepolia Testnet**:
```bash
npx hardhat run scripts/deploy.js --network baseSepolia
```
*(This automatically exports the deployed contract address and ABI to both `frontend/src/contracts/` and `backend/src/contracts/`.)*

### 2. Backend API (`vericred/backend`)
```bash
cd vericred/backend
npm install
cp .env.example .env
node src/scripts/seed.js
npm run dev
```
The API server runs at `http://localhost:5000`.

### 3. Frontend Client (`vericred/frontend`)
```bash
cd vericred/frontend
npm install
cp .env.example .env
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Hackathon Demo Flow (5 Scenes)

1. **University Issuance (`/university`)**: Sign in with the pre-seeded GIKI administrator account (`admin@giki.edu.pk` / `Password123!` or click **Sign In as GIKI Administrator**) and mint a Soulbound Token to a student wallet.
2. **Student Certificate (`/student`)**: Connect MetaMask (or click **Preview Demo Student**) to inspect the print-ready academic certificate and dynamic QR code.
3. **Public Verification (`/verify/CRED-0001`)**: Open without logging in or connecting a wallet to verify the credential's `VERIFIED` status and audit trail.
4. **Soulbound Transfer Test**: Inside the student certificate modal, click **Attempt Transfer** to observe the on-chain rejection enforcing ERC-5192 non-transferability.
5. **On-Chain Revocation**: Revoke `CRED-0001` from the University Dashboard, then refresh `/verify/CRED-0001` to see the status immediately switch to `REVOKED`.

---

## License
MIT
