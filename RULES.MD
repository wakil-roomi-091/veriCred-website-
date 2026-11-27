# Development Rules & Engineering Standards (RULES.MD)

## 1. Prime Directive: Non-Negotiable Blockchain Principles

### 1.1 The Single Source of Truth Rule
- **The blockchain is ALWAYS the single source of truth for credential authenticity and revocation status.**
- The MongoDB database exists solely for caching, institutional administrative workflows, and pre-issuance metadata.
- Under NO circumstance should the verification page determine a certificate's authenticity by querying the database alone. The verification flow MUST query the smart contract.

### 1.2 The Privacy & Zero-PII Rule
- **NEVER put sensitive personally identifiable information (PII) on a public blockchain.**
- Do NOT store student National ID / CNIC numbers, home addresses, phone numbers, or private academic transcripts on-chain.
- Only store non-sensitive metadata: Student Name, Course/Event Title, Credential ID, Issuing University Address, Student Wallet Address, and Issuance Date.

### 1.3 The Soulbound Immutability Rule (ERC-5192)
- Tokens MUST be strictly non-transferable.
- Overrides of `_update` or token transfer hooks must strictly reject any transfer where `from != address(0)` and `to != address(0)`.
- The contract must emit `Locked(tokenId)` upon minting and return `true` for `locked(tokenId)`.

### 1.4 The Revocation Auditability Rule
- Revocation of a credential must update its on-chain status (`isRevoked = true`) rather than burning the token.
- Preserving the historical issuance record on-chain is mandatory for providing an immutable audit trail.

---

## 2. Smart Contract Engineering Rules (Solidity)
1. **Solidity Version**: Target `^0.8.20` or newer.
2. **Access Control**: Use OpenZeppelin's `Ownable` pattern. Never leave administrative functions unrestricted.
3. **Custom Errors Over String Reverts**: Use custom Solidity errors (e.g. `error ErrUnauthorizedIssuer()`, `error ErrSoulboundCannotBeTransferred(uint256 tokenId)`) to optimize gas and provide clear error diagnostics.
4. **Input Validation**:
   - Check that `studentWallet != address(0)`.
   - Check that `credentialId` is not empty and hasn't been minted already.
   - Enforce that only the original issuing university or contract admin can revoke.
5. **Event Emission**:
   - Emit `CredentialIssued(uint256 indexed tokenId, string credentialId, address indexed issuer, address indexed student)`
   - Emit `CredentialRevoked(uint256 indexed tokenId, string credentialId, address indexed issuer, string reason)`
   - Emit `Locked(uint256 indexed tokenId)`

---

## 3. Frontend Engineering Rules (React + Vite)
1. **Zero-Wallet Verification**: The Public Verification page (`/verify/:credentialId`) MUST function cleanly without requiring the user to have MetaMask installed or connected. It must use a public JSON-RPC provider (Base Sepolia).
2. **Graceful Network Switching**: When a university or student connects MetaMask, verify that the chain ID is `84532` (Base Sepolia). If not, trigger an automatic `wallet_switchEthereumChain` request with `wallet_addEthereumChain` fallback.
3. **Clean Loading & Error States**:
   - Show skeleton loaders while querying RPC.
   - Display clear, non-cryptic error messages when an invalid credential ID is entered.
4. **Responsive Certificate Rendering**: Certificates must maintain crisp, printable aspect ratios across both desktop and mobile viewports.

---

## 4. Backend Engineering Rules (Node.js + Express)
1. **Environment Secrets**: Never commit `.env` files or private keys. Provide a complete `.env.example`.
2. **Password Security**: Passwords for university accounts must be hashed with `bcryptjs` using a minimum salt rounds factor of 10.
3. **Wallet Normalization**: Always lowercase and checksum Ethereum addresses before storing in MongoDB.
4. **Graceful Fallback**: If the database connection drops, return clean error responses; ensure the frontend is informed to query RPC directly for verification.

---

## 5. Git & Collaboration Rules
1. **Branch / Directory Boundaries**:
   - `frontend/`: UI, client hooks, and web3 components.
   - `backend/`: Server, models, controllers, and database logic.
   - `blockchain/`: Contracts, Hardhat config, tests, and deployment scripts.
2. **Do Not Start Building Ahead**: Follow the phased plan in `TASK.MD`. Complete testing locally before deploying to testnet.
