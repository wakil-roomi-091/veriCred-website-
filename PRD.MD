# Product Requirements Document (PRD)
## Project: VeriCred (Verifiable Credentials via Soulbound Tokens)
**Document Version:** 1.0.0  
**Target Platform:** Base Sepolia Testnet (Chain ID 84532)  
**Target Release:** Hackathon MVP  

---

## 1. Executive Summary
VeriCred addresses the global problem of credential fraud and inefficient certificate verification. By leveraging Ethereum Improvement Proposal (EIP) 5192—Soulbound Tokens—VeriCred creates a tamper-proof credential pipeline connecting Universities, Students, and Third-Party Verifiers. The blockchain serves as the single source of truth for credential authenticity and revocation status.

---

## 2. Product Personas
### Persona 1: University Administrator (Issuer)
- **Profile:** Authorized staff member of a recognized educational or training institution.
- **Pain Points:** High overhead handling verification requests from employers; fear of fake certificates issued under their institution's name.
- **Key Needs:** Simple dashboard to create courses/events, enroll students, issue cryptographically verifiable credentials on-chain, and revoke credentials in cases of academic fraud.

### Persona 2: Student / Recipient (Holder)
- **Profile:** Student or workshop attendee who has earned a certificate or degree.
- **Pain Points:** Paper certificates can be lost or damaged; PDF files carry low credibility and can be accused of being forged.
- **Key Needs:** Web3 portal to view earned credentials, display a branded certificate, generate a shareable verification QR code, and export credentials.

### Persona 3: Employer / Recruiter (Verifier)
- **Profile:** Hiring manager, academic auditor, or background check agent.
- **Pain Points:** Waiting days or weeks for manual registrar verification; dealing with fake resumes and forged certificates.
- **Key Needs:** A public URL or QR code scanner that verifies credential authenticity directly from the blockchain in under 3 seconds, requiring no login or Web3 tooling.

---

## 3. Functional Requirements

### 3.1 Module A: University / Organizer Dashboard
| ID | Requirement | Description | Priority |
| :--- | :--- | :--- | :--- |
| **REQ-A1** | University Registration | Registration flow capturing Institution Name, Accreditation ID, Official Email, Admin Address. | P0 |
| **REQ-A2** | Institution Login & Auth | JWT-based authentication for off-chain administrative records. | P0 |
| **REQ-A3** | Event & Course Management | Ability to create events/courses (Title, Code, Completion Date, Description). | P0 |
| **REQ-A4** | Student Directory & Binding | Register student real-world identity (Name, Student ID, Email) bound to their public EVM Wallet Address. | P0 |
| **REQ-A5** | Single Credential Issuance | University admin mints an SBT directly to a student's wallet by invoking `issueCredential(...)`. | P0 |
| **REQ-A6** | Credential Revocation | Authorized issuer invokes `revokeCredential(tokenId, reason)` to update on-chain status. | P0 |
| **REQ-A7** | Issuance History & Explorer Links | Table of all issued credentials with live links to BaseScan explorer. | P1 |
| **REQ-A8** | Bulk Credential Issuance | CSV upload or batch issuance transaction to mint multiple SBTs in one go. | P2 |

### 3.2 Module B: Student Dashboard
| ID | Requirement | Description | Priority |
| :--- | :--- | :--- | :--- |
| **REQ-B1** | MetaMask Wallet Connection | One-click Web3 wallet connector supporting Base Sepolia network switching. | P0 |
| **REQ-B2** | Credential Retrieval | Reads tokens owned by connected address via smart contract calls (`balanceOf` / token query). | P0 |
| **REQ-B3** | Certificate Display Card | High-resolution visual certificate featuring student name, course title, issuing institution, date, and seal. | P0 |
| **REQ-B4** | Dynamic QR Code | On-the-fly QR code pointing to public verification endpoint: `/verify/:credentialId`. | P0 |
| **REQ-B5** | Non-Transferability Notice | Clear UI explanation and failed transfer sandbox illustrating soulbound token mechanics. | P1 |
| **REQ-B6** | Certificate Download | Option to export certificate as PNG or PDF with embedded QR code. | P1 |

### 3.3 Module C: Public Verification Portal
| ID | Requirement | Description | Priority |
| :--- | :--- | :--- | :--- |
| **REQ-C1** | Zero-Auth Access | Public access via `/verify/:credentialId` without login, wallet connection, or gas fees. | P0 |
| **REQ-C2** | Direct On-Chain Query | Reads contract state (`verifyCredential` / `getCredential`) directly via standard RPC. | P0 |
| **REQ-C3** | Real-Time Status Badging | Explicit status display: `[VERIFIED]` (Green) or `[REVOKED]` (Red) with timestamp. | P0 |
| **REQ-C4** | Audit Details Display | Displays Issuer Name & Address, Student Wallet Address, Issuance Date, Token ID, and Tx Hash. | P0 |
| **REQ-C5** | In-Browser QR Scanner | Integrated camera scanner allowing employers to scan certificates directly from mobile or desktop. | P1 |
| **REQ-C6** | BaseScan Deep Link | Direct link to the minting and revocation transactions on the Base Sepolia block explorer. | P1 |

---

## 4. Smart Contract Specifications (ERC-721 + ERC-5192)
### 4.1 Interface Conformance
The core contract `UniversityCredentialSBT.sol` must conform to:
1. **OpenZeppelin ERC-721**: Standard token tracking (`ownerOf`, `balanceOf`, `name`, `symbol`).
2. **ERC-5192 (Minimal Soulbound Tokens)**:
   - Event `Locked(uint256 tokenId)` emitted upon minting.
   - Function `locked(uint256 tokenId) external view returns (bool)` returning `true` for all valid tokens.
   - Overridden transfer hooks (`_update` / `_beforeTokenTransfer`) that revert on any transfer where `from != address(0)` and `to != address(0)`.
3. **Access Control**:
   - `onlyOwner`: Contract deployer controls university authorization (`registerIssuer`, `deactivateIssuer`).
   - `onlyAuthorizedIssuer`: Only active registered universities can call `issueCredential`.
   - `onlyOriginalIssuerOrAdmin`: Only the issuing university or contract owner can call `revokeCredential`.

---

## 5. Non-Functional Requirements (NFR)
### 5.1 Privacy & Compliance
- **Zero PII On-Chain**: No government identification numbers (CNIC, SSN, Passport), phone numbers, or private academic transcripts shall be stored in contract state or event logs.
- Off-chain storage in MongoDB maintains the mapping of student personal information to public wallet addresses with strict access control.

### 5.2 Performance & Reliability
- Public verification page load and smart contract query execution must complete in `< 2.5 seconds`.
- If the MongoDB backend is offline, the verification portal must continue functioning by falling back directly to the smart contract RPC.

### 5.3 Usability & Accessibility
- Clean responsive layout for both mobile and desktop screens.
- Automatic prompt in frontend if user's MetaMask is connected to an unsupported network (guiding switch to Base Sepolia `84532`).

---

## 6. Success Metrics & Acceptance Criteria
1. **100% Transfer Lock**: Student wallet cannot transfer SBT to another address under any condition.
2. **Instant Status Flip**: Calling `revokeCredential` on-chain updates the public verification status from `VERIFIED` to `REVOKED` immediately upon block confirmation.
3. **Zero Wallet Requirement for Verifiers**: Verifiers can audit credentials without having MetaMask installed or holding ETH.
4. **Complete Demo Flow Execution**: Successful live demo across the 5 hackathon scenes within 5 minutes.
