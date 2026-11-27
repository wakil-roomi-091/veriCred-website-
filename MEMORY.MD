# Project Context & Active State Memory (MEMORY.MD)

## 1. Project Identity
- **Project Name**: VeriCred (Verifiable University & Event Credentials using Soulbound Tokens)
- **Target Event**: Blockchain Hackathon
- **Working Directory**: `e:\BLOCK CHAIN PROJECT`
- **Current Phase**: Implementation Complete (Production Build & Automated Tests Verified)

---

## 2. System Verification Summary
1. **Smart Contracts (`vericred/blockchain`)**:
   - `UniversityCredentialSBT.sol` & `IERC5192.sol`: **Compiled with zero errors** (Cancun EVM, Solidity 0.8.24).
   - Test Suite: **15/15 tests passing** (`test/UniversityCredentialSBT.test.js`).
   - Deployment automation: `scripts/deploy.js` verified; exports ABI and addresses directly to `frontend` and `backend`.
2. **Backend API (`vericred/backend`)**:
   - Express server running on port `5000`.
   - Connected to MongoDB (`mongodb://127.0.0.1:27017/vericred`).
   - Seed script executed: GIKI university, demo course, student Ahmed Khan, and credential `CRED-0001` initialized.
3. **Frontend Client (`vericred/frontend`)**:
   - React 18 + Vite + Tailwind CSS.
   - Production bundle compiled (`npm run build`) in 11.12s.
   - Includes University Portal, Student Portal, Certificate Viewer with dynamic QR code, and zero-login Public Verification.

---

## 3. Network & Configuration Parameters

| Parameter | Configuration Value |
| :--- | :--- |
| **Network Name** | Base Sepolia |
| **RPC URL** | `https://sepolia.base.org` |
| **Chain ID** | `84532` (Hex: `0x14a34`) |
| **Currency Symbol** | `ETH` |
| **Block Explorer** | `https://sepolia.basescan.org` |
| **Faucet** | `https://www.alchemy.com/faucets/base-sepolia` |
| **Local Contract Address** | `0x5FbDB2315678afecb367f032d93F642f64180aa3` |
| **Demo University** | GIKI (Ghulam Ishaq Khan Institute) |
| **Demo Admin Email** | `admin@giki.edu.pk` |
| **Demo Password** | `Password123!` |
| **Demo Student** | Ahmed Khan (`0x70997970c51812dc3a010c7d01b50e0d17dc79c8`) |
| **Demo Credential ID** | `CRED-0001` |

---

## 4. How to Launch and Demo VeriCred

### Terminal 1: Backend API
```powershell
cd "e:\BLOCK CHAIN PROJECT\vericred\backend"
npm run dev
# Running on http://localhost:5000
```

### Terminal 2: Frontend Web App
```powershell
cd "e:\BLOCK CHAIN PROJECT\vericred\frontend"
npm run dev
# Running on http://localhost:5173
```

### Terminal 3 (Optional): Local Hardhat Node
```powershell
cd "e:\BLOCK CHAIN PROJECT\vericred\blockchain"
npx hardhat node
```
To deploy to live Base Sepolia testnet:
```powershell
cd "e:\BLOCK CHAIN PROJECT\vericred\blockchain"
npx hardhat run scripts/deploy.js --network baseSepolia
```
*(Requires `PRIVATE_KEY` and test ETH from the Base Sepolia faucet in `vericred/blockchain/.env`)*
