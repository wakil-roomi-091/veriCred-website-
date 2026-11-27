# System Design & UI/UX Specification (DESING.MD)

## 1. Design System & Theme
VeriCred adopts an **Institutional Web3** visual identity—combining the authority of traditional academic credentials with the modern precision of blockchain interfaces.

### 1.1 Color Palette
- **Primary / Academic Navy**: `#0F172A` (Slate 900) — Represents authority, tradition, and security.
- **Brand / Electric Blue**: `#2563EB` (Blue 600) — Represents technology, Ethereum/Base ecosystem.
- **Success / Authenticity Emerald**: `#059669` (Emerald 600) — Used for `[VERIFIED]` badges and validated states.
- **Alert / Revocation Crimson**: `#DC2626` (Red 600) — Used for `[REVOKED]` badges and rejected transfers.
- **Neutral Dark / Card Background**: `#1E293B` (Slate 800)
- **Neutral Light / Body Surface**: `#F8FAFC` (Slate 50)
- **Border & Subtle Accents**: `#334155` (Slate 700) / `#E2E8F0` (Slate 200)

### 1.2 Typography
- **Headings**: `Inter` / `Plus Jakarta Sans`, Semi-Bold to Bold.
- **Certificate Headers**: `Cinzel` or `Playfair Display` serif font for academic elegance.
- **Monospace (Addresses, Hashes, IDs)**: `JetBrains Mono` or `Fira Code`.

---

## 2. Component Hierarchy & Page Architecture

```mermaid
graph TD
    App[App.jsx - Router & Web3Provider]
    App --> Nav[Navbar / Wallet Connector]
    App --> Landing[Landing Page]
    App --> UniDash[University Dashboard]
    App --> StuDash[Student Dashboard]
    App --> VerifyPortal[Public Verification Portal]
    
    UniDash --> UniStats[Statistics Overview]
    UniDash --> EventManager[Event & Course Manager]
    UniDash --> IssueModal[Mint SBT Credential Modal]
    UniDash --> IssueHistory[Issued Credentials Table]
    
    StuDash --> CredGrid[Credential Gallery Grid]
    CredGrid --> CertCard[Certificate Card View]
    CertCard --> CertModal[High-Res Certificate & QR Modal]
    CertCard --> TransferModal[Attempt Transfer Rejection Demo]
    
    VerifyPortal --> QRReader[Camera QR Scanner]
    VerifyPortal --> StatusCard[On-Chain Status Result Card]
    StatusCard --> ChainDetails[BaseScan Explorer Deep Links]
```

---

## 3. Data Schemas & Structures

### 3.1 Smart Contract Data Structures (`Solidity`)
```solidity
struct Credential {
    string credentialId;      // e.g. "CRED-0001" (unique human-readable ID)
    string studentName;       // Recipient name
    string courseName;        // Course / Event title
    address studentWallet;    // Recipient wallet address
    address issuer;           // Issuing university wallet
    uint256 issueDate;        // Block timestamp of issuance
    bool isRevoked;           // On-chain revocation flag
    string revocationReason;  // Human-readable revocation reason
}

struct Issuer {
    string name;              // e.g. "GIKI"
    string officialEmail;     // e.g. "admin@giki.edu.pk"
    bool isActive;            // Authorization status
    uint256 registeredAt;     // Registration timestamp
}
```

### 3.2 Backend MongoDB Models (`Mongoose`)

#### 1. University Schema (`models/University.js`)
```javascript
const UniversitySchema = new mongoose.Schema({
  name: { type: String, required: true },
  walletAddress: { type: String, required: true, unique: true, lowercase: true },
  accreditationId: { type: String, required: true, unique: true },
  officialEmail: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
```

#### 2. Event/Course Schema (`models/Event.js`)
```javascript
const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  code: { type: String, required: true },
  description: { type: String },
  issuerWallet: { type: String, required: true, lowercase: true },
  completionDate: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now }
});
```

#### 3. Student Schema (`models/Student.js`)
```javascript
const StudentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  studentId: { type: String, required: true, unique: true },
  email: { type: String, required: true },
  walletAddress: { type: String, required: true, lowercase: true },
  registeredBy: { type: String, required: true, lowercase: true },
  createdAt: { type: Date, default: Date.now }
});
```

#### 4. Credential Record Schema (`models/CredentialRecord.js`)
```javascript
const CredentialRecordSchema = new mongoose.Schema({
  credentialId: { type: String, required: true, unique: true },
  tokenId: { type: Number, required: true },
  courseName: { type: String, required: true },
  studentName: { type: String, required: true },
  studentWallet: { type: String, required: true, lowercase: true },
  issuerWallet: { type: String, required: true, lowercase: true },
  transactionHash: { type: String, required: true },
  issueDate: { type: Date, default: Date.now },
  isRevoked: { type: Boolean, default: false },
  revocationReason: { type: String, default: "" },
  revocationTxHash: { type: String, default: "" }
});
```

---

## 4. UI/UX Wireframe & Screen Specifications

### 4.1 Certificate Visual Component
The digital certificate rendered in both the Student Dashboard and Verification Modal features:
- **Header**: Institutional Logo & Title ("Certificate of Academic Excellence / Workshop Completion").
- **Recipient Line**: "This is to certify that **Ahmed Khan** has successfully completed...".
- **Course Name**: "Blockchain Development Workshop".
- **Institution Badge**: "Issued by GIKI (Authorized Issuer)".
- **Metadata Footer**:
  - Issue Date: `26 Nov 2026`
  - Credential ID: `CRED-0001`
  - Token ID: `#1` (Base Sepolia)
  - Student Wallet: `0x71C...3a9`
- **Security Features**:
  - Embedded Dynamic QR Code pointing to verification URL.
  - Guilloché border watermark styling.
  - "Soulbound ERC-5192 Verified" holographic seal icon.

### 4.2 Public Verification Page (`/verify/:credentialId`)
1. **Hero Status Indicator**:
   - If Valid: Glowing Emerald Shield with text: `CERTIFICATE AUTHENTIC & VERIFIED ON-CHAIN`.
   - If Revoked: Crimson Warning Shield with text: `CERTIFICATE HAS BEEN REVOKED BY ISSUING AUTHORITY`.
2. **On-Chain Audit Matrix**:
   - Smart Contract Address: `0x...` (Clickable to BaseScan)
   - Issuer Name & Wallet Address
   - Student Recipient Wallet Address
   - Token ID & EIP-5192 Soulbound Status (`Locked = true`)
   - Issuance Timestamp
   - Mint Transaction Hash
3. **Interactive Actions**:
   - "Scan Another Certificate" (Launches camera QR scanner)
   - "View Live Contract on BaseScan"

---

## 5. Security & Verification Flow Diagram

```mermaid
sequenceDiagram
    autonumber
    actor Verifier as Employer / Verifier
    participant Portal as Verification UI
    participant RPC as Base Sepolia RPC
    participant Contract as UniversityCredentialSBT

    Verifier->>Portal: Navigates to /verify/CRED-0001 or Scans QR
    Portal->>RPC: eth_call getCredentialByCredentialId("CRED-0001")
    RPC->>Contract: Query Credential struct & isRevoked
    Contract-->>RPC: Returns (id, student, course, wallet, issuer, date, isRevoked)
    RPC-->>Portal: Decoded credential data
    alt isRevoked == false
        Portal->>Verifier: Display [VERIFIED] Green Badge & Issuer Details
    else isRevoked == true
        Portal->>Verifier: Display [REVOKED] Red Badge with Revocation Reason
    end
```
