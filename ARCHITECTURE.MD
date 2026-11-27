# System Architecture & Technical Specifications (ARCHITECTURE.MD)

## 1. System Topology Overview
The VeriCred platform is structured into four decoupled layers to guarantee system resilience, security, and decentralized trust.

```mermaid
flowchart TB
    subgraph Client_Layer [Frontend Client (React + Vite)]
        A[University Dashboard]
        B[Student Wallet Dashboard]
        C[Public Verification Portal]
        D[MetaMask / Web3 Injected Provider]
        E[qrcode.react & Scanner]
    end

    subgraph Backend_Layer [Application Services (Node.js + Express)]
        F[REST API Controllers]
        G[Auth & JWT Service]
        H[Student-Wallet Binding Manager]
        I[Transaction Syncer / Indexer]
    end

    subgraph Data_Layer [Off-Chain Storage]
        J[(MongoDB Database)]
        J1[University Accounts]
        J2[Course/Event Metadata]
        J3[Student Profiles]
        J4[Credential Cache]
    end

    subgraph Blockchain_Layer [EVM Consensus (Base Sepolia - Chain ID 84532)]
        K[UniversityCredentialSBT.sol]
        K1[ERC-721 Core]
        K2[ERC-5192 Locked Logic]
        K3[Issuer Registry Mapping]
        K4[Credential Storage Structs]
    end

    subgraph External_RPC [Public RPC & Explorer]
        L[Base Sepolia RPC Endpoint]
        M[BaseScan Block Explorer]
    end

    %% Client to Backend
    A -->|JWT Authenticated REST| F
    B -->|Fetch Profile & Metadata| F
    F --> J

    %% Client to Blockchain
    A -->|Sign & Send Mint/Revoke Tx| D
    D -->|Broadcast Transactions| L
    L --> K

    %% Direct Public Verification (Decentralized Trust)
    C -->|Direct eth_call (No Login)| L
    L --> K

    %% Explorer Links
    C -.->|Deep Link| M
    A -.->|Audit Tx| M
```

---

## 2. Layer-by-Layer Architectural Details

### 2.1 Layer 1: Client Application (Frontend)
- **Framework**: React 18 with Vite build toolchain.
- **Styling**: Tailwind CSS for high-fidelity responsive UI components.
- **Web3 Interaction**:
  - `ethers.js` (v6) handles contract abstraction, provider setup, and contract calls.
  - Dual provider pattern:
    - **Injected Provider (MetaMask)**: Used by Universities to sign transactions (`issueCredential`, `revokeCredential`).
    - **Static JSON-RPC Provider**: Used by the Public Verification Portal to read contract state directly, requiring no user wallet.
- **QR Code Engine**:
  - `qrcode.react`: Generates dynamic SVG QR codes encoding verification URLs.
  - `html5-qrcode`: In-browser camera scanning module for verifiers.

### 2.2 Layer 2: Application Backend (API Gateway)
- **Framework**: Node.js with Express.js.
- **Role**: Manages off-chain operational data, authentication, and index caching.
- **Key Decoupling Decision**: The backend is **NOT** the authority on credential validity. If the backend server is terminated, public verification continues without interruption because all credential states are queried directly from the blockchain.

### 2.3 Layer 3: Database Storage (MongoDB)
- **Role**: Stores institutional accounts, hashed passwords, event descriptions, and non-sensitive student registration details.
- **Indexing**: Indexes `credentialId`, `walletAddress`, and `transactionHash` for fast search and display in administrative dashboards.

### 2.4 Layer 4: Smart Contract Layer (Base Sepolia)
- **Network**: Base Sepolia Testnet (Chain ID: `84532`).
- **Standard**: ERC-721 + ERC-5192 (Minimal Soulbound Tokens).
- **Consensus & Guarantees**: Immutable execution, non-transferable token ownership, authorized multi-issuer access control.

---

## 3. On-Chain vs. Off-Chain Storage Matrix

| Data Attribute | Storage Location | Rationale |
| :--- | :--- | :--- |
| **Credential ID** (e.g. `CRED-0001`) | Both (On-chain & DB) | Unique anchor for verification lookups. |
| **Token ID** (`uint256`) | Both (On-chain & DB) | Canonical ERC-721 token identifier. |
| **Recipient Student Name** | Both (On-chain & DB) | Public credential display. |
| **Course / Event Title** | Both (On-chain & DB) | Public credential display. |
| **Recipient Wallet Address** | Both (On-chain & DB) | Proof of ownership and soulbound recipient. |
| **Issuer Wallet Address** | Both (On-chain & DB) | Verifiable authorization audit. |
| **Issuance Timestamp** | On-Chain (`block.timestamp`) | Tamper-proof timestamping. |
| **Revocation Status & Reason** | On-Chain (`bool`, `string`) | Single source of truth for authenticity. |
| **Student National ID / CNIC** | **Off-Chain / Not Stored** | **Strict Privacy Rule**: Prevent permanent public identity exposure. |
| **Student Private Phone/Email** | Off-Chain (MongoDB only) | University internal contact records. |
| **University Password Hash** | Off-Chain (MongoDB only) | Admin authentication credentials. |

---

## 4. Smart Contract Architecture (`UniversityCredentialSBT.sol`)

### 4.1 Inheritance & Standards Hierarchy
```
OpenZeppelin ERC721
       ▲
       │
OpenZeppelin Ownable
       ▲
       │
IERC5192 (Soulbound Interface)
       ▲
       │
UniversityCredentialSBT
```

### 4.2 State Variables & Mappings
- `uint256 private _nextTokenId`: Auto-incrementing token identifier counter.
- `mapping(address => Issuer) public authorizedIssuers`: Maps university wallet to its `Issuer` struct.
- `mapping(uint256 => Credential) private _credentials`: Maps `tokenId` to its full `Credential` struct.
- `mapping(string => uint256) private _credentialIdToTokenId`: Maps human-readable ID (`"CRED-0001"`) to internal `tokenId`.
- `mapping(string => bool) private _usedCredentialIds`: Guard against duplicate credential ID minting.

### 4.3 ERC-5192 Soulbound Restriction Mechanism
In OpenZeppelin contracts v5, transfer mechanics are centralized in the `_update` function:
```solidity
function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
    address from = _ownerOf(tokenId);
    
    // Allow minting (from == address(0)) and burning (to == address(0))
    // Strictly revert on user-to-user transfers
    if (from != address(0) && to != address(0)) {
        revert ErrSoulboundCannotBeTransferred(tokenId);
    }
    
    return super._update(to, tokenId, auth);
}
```
Upon minting, the contract emits the standard ERC-5192 event:
```solidity
emit Locked(tokenId);
```
And returns:
```solidity
function locked(uint256 tokenId) external view override returns (bool) {
    _requireOwned(tokenId);
    return true;
}
```

---

## 5. Security & Threat Modeling

| Threat Vector | Mitigation Strategy |
| :--- | :--- |
| **Credential Forgery** | Only addresses authorized by the contract owner in `authorizedIssuers` can call `issueCredential`. |
| **Credential Theft / Reselling** | Overridden `_update` logic rejects any transfer where `from != 0` and `to != 0`. |
| **Unauthorized Revocation** | `revokeCredential` verifies that `msg.sender == credential.issuer || msg.sender == owner()`. |
| **Identity Impersonation** | University registers student identity and binds it to their validated wallet prior to minting. |
| **Private Data Leakage** | Architectural guarantee: No student PII (ID numbers, private contacts) is ever passed to contract functions. |
| **Database Corruption / Loss** | Verification portal queries the blockchain RPC directly; database loss does not invalidate issued credentials. |
