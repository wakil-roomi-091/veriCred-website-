// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "./IERC5192.sol";

/**
 * @title UniversityCredentialSBT
 * @notice Soulbound Token (SBT) smart contract for issuing verifiable,
 * non-transferable academic and event credentials on Base Sepolia.
 * @dev Conforms to ERC-721 and ERC-5192 (Minimal Soulbound Tokens).
 */
contract UniversityCredentialSBT is ERC721, Ownable, IERC5192 {
    // --- Data Structures ---

    struct Credential {
        string credentialId;
        string studentName;
        string courseName;
        address studentWallet;
        address issuer;
        uint256 issueDate;
        bool isRevoked;
        string revocationReason;
        uint256 tokenId;
    }

    struct Issuer {
        string name;
        string officialEmail;
        bool isActive;
        uint256 registeredAt;
    }

    // --- State Variables ---

    uint256 private _nextTokenId;

    // Authorized university issuers: wallet => Issuer
    mapping(address => Issuer) public authorizedIssuers;

    // Token ID to Credential details
    mapping(uint256 => Credential) private _credentials;

    // Human-readable Credential ID to Token ID
    mapping(string => uint256) private _credentialIdToTokenId;

    // Track used Credential IDs to prevent duplicates
    mapping(string => bool) private _usedCredentialIds;

    // List of all token IDs minted
    uint256[] private _allTokenIds;

    // --- Custom Errors ---

    error ErrUnauthorizedCaller();
    error ErrIssuerNotActive();
    error ErrCredentialAlreadyExists(string credentialId);
    error ErrCredentialNotFound(string credentialId);
    error ErrSoulboundCannotBeTransferred(uint256 tokenId);
    error ErrAlreadyRevoked(string credentialId);
    error ErrInvalidAddress();
    error ErrEmptyField();

    // --- Events ---

    event IssuerRegistered(address indexed issuerAddress, string name, string officialEmail, uint256 registeredAt);
    event IssuerDeactivated(address indexed issuerAddress);
    event CredentialIssued(
        uint256 indexed tokenId,
        string credentialId,
        address indexed issuer,
        address indexed studentWallet,
        string studentName,
        string courseName,
        uint256 issueDate
    );
    event CredentialRevoked(
        uint256 indexed tokenId,
        string credentialId,
        address indexed revokedBy,
        string reason,
        uint256 timestamp
    );

    // --- Modifiers ---

    modifier onlyAuthorizedIssuer() {
        if (!authorizedIssuers[msg.sender].isActive) {
            revert ErrIssuerNotActive();
        }
        _;
    }

    // --- Constructor ---

    constructor() ERC721("VeriCred University SBT", "VCRED") Ownable(msg.sender) {
        // Token IDs start at 1
        _nextTokenId = 1;
    }

    // --- Issuer Management (Admin Only) ---

    /**
     * @notice Registers a new educational institution or event organizer.
     * @param issuerAddress Wallet address authorized to mint credentials.
     * @param name Name of the university / institution (e.g. "GIKI").
     * @param officialEmail Official contact email of the institution.
     */
    function registerIssuer(
        address issuerAddress,
        string calldata name,
        string calldata officialEmail
    ) external onlyOwner {
        if (issuerAddress == address(0)) revert ErrInvalidAddress();
        if (bytes(name).length == 0 || bytes(officialEmail).length == 0) revert ErrEmptyField();

        authorizedIssuers[issuerAddress] = Issuer({
            name: name,
            officialEmail: officialEmail,
            isActive: true,
            registeredAt: block.timestamp
        });

        emit IssuerRegistered(issuerAddress, name, officialEmail, block.timestamp);
    }

    /**
     * @notice Deactivates an existing issuer.
     * @param issuerAddress Wallet address of the issuer to deactivate.
     */
    function deactivateIssuer(address issuerAddress) external onlyOwner {
        if (!authorizedIssuers[issuerAddress].isActive) revert ErrIssuerNotActive();
        authorizedIssuers[issuerAddress].isActive = false;
        emit IssuerDeactivated(issuerAddress);
    }

    // --- Credential Issuance ---

    /**
     * @notice Mints a new Soulbound Credential token to a recipient student wallet.
     * @param studentWallet Address of the student receiving the certificate.
     * @param credentialId Unique human-readable identifier (e.g. "CRED-0001").
     * @param studentName Real-world name of the student.
     * @param courseName Name of the course, event, or workshop.
     * @return tokenId The minted token identifier.
     */
    function issueCredential(
        address studentWallet,
        string calldata credentialId,
        string calldata studentName,
        string calldata courseName
    ) external onlyAuthorizedIssuer returns (uint256) {
        if (studentWallet == address(0)) revert ErrInvalidAddress();
        if (bytes(credentialId).length == 0 || bytes(studentName).length == 0 || bytes(courseName).length == 0) {
            revert ErrEmptyField();
        }
        if (_usedCredentialIds[credentialId]) {
            revert ErrCredentialAlreadyExists(credentialId);
        }

        uint256 currentTokenId = _nextTokenId;
        _nextTokenId++;

        // Store credential details
        _credentials[currentTokenId] = Credential({
            credentialId: credentialId,
            studentName: studentName,
            courseName: courseName,
            studentWallet: studentWallet,
            issuer: msg.sender,
            issueDate: block.timestamp,
            isRevoked: false,
            revocationReason: "",
            tokenId: currentTokenId
        });

        _credentialIdToTokenId[credentialId] = currentTokenId;
        _usedCredentialIds[credentialId] = true;
        _allTokenIds.push(currentTokenId);

        // Mint token to student wallet
        _safeMint(studentWallet, currentTokenId);

        // Emit ERC-5192 Locked event
        emit Locked(currentTokenId);

        // Emit high-level issuance event
        emit CredentialIssued(
            currentTokenId,
            credentialId,
            msg.sender,
            studentWallet,
            studentName,
            courseName,
            block.timestamp
        );

        return currentTokenId;
    }

    // --- Credential Revocation ---

    /**
     * @notice Revokes a previously issued credential.
     * Preserves audit record while marking the credential as revoked.
     * @param credentialId The unique identifier of the credential.
     * @param reason The justification for revocation.
     */
    function revokeCredential(string calldata credentialId, string calldata reason) external {
        if (!_usedCredentialIds[credentialId]) {
            revert ErrCredentialNotFound(credentialId);
        }

        uint256 tokenId = _credentialIdToTokenId[credentialId];
        Credential storage cred = _credentials[tokenId];

        // Only original issuer or contract owner can revoke
        if (msg.sender != cred.issuer && msg.sender != owner()) {
            revert ErrUnauthorizedCaller();
        }

        if (cred.isRevoked) {
            revert ErrAlreadyRevoked(credentialId);
        }

        cred.isRevoked = true;
        cred.revocationReason = reason;

        emit CredentialRevoked(tokenId, credentialId, msg.sender, reason, block.timestamp);
    }

    // --- ERC-5192 Soulbound Token Locking Mechanism ---

    /**
     * @notice Returns the locked status of a token according to EIP-5192.
     * @param tokenId The identifier for an NFT.
     * @return True for all valid credentials (always locked).
     */
    function locked(uint256 tokenId) external view override returns (bool) {
        _requireOwned(tokenId);
        return true;
    }

    /**
     * @dev Overrides OpenZeppelin ERC721 _update hook to strictly enforce non-transferability.
     * Allows minting (from == 0) and burning (to == 0).
     * Reverts on any peer-to-peer transfer.
     */
    function _update(
        address to,
        uint256 tokenId,
        address auth
    ) internal virtual override returns (address) {
        address from = _ownerOf(tokenId);

        // Block transfers between non-zero addresses (Soulbound enforcement)
        if (from != address(0) && to != address(0)) {
            revert ErrSoulboundCannotBeTransferred(tokenId);
        }

        return super._update(to, tokenId, auth);
    }

    // --- Public Verification & View Helpers ---

    /**
     * @notice Verifies a credential by its human-readable credentialId.
     * Can be called freely by any public verifier without gas or login.
     */
    function verifyCredential(string calldata credentialId)
        external
        view
        returns (
            bool isValid,
            bool isRevokedStatus,
            string memory studentName,
            string memory courseName,
            address studentWallet,
            address issuer,
            uint256 issueDate,
            string memory revocationReason
        )
    {
        if (!_usedCredentialIds[credentialId]) {
            return (false, false, "", "", address(0), address(0), 0, "");
        }

        uint256 tokenId = _credentialIdToTokenId[credentialId];
        Credential memory cred = _credentials[tokenId];

        return (
            !cred.isRevoked,
            cred.isRevoked,
            cred.studentName,
            cred.courseName,
            cred.studentWallet,
            cred.issuer,
            cred.issueDate,
            cred.revocationReason
        );
    }

    /**
     * @notice Returns full Credential details by credentialId.
     */
    function getCredential(string calldata credentialId) external view returns (Credential memory) {
        if (!_usedCredentialIds[credentialId]) revert ErrCredentialNotFound(credentialId);
        return _credentials[_credentialIdToTokenId[credentialId]];
    }

    /**
     * @notice Returns full Credential details by tokenId.
     */
    function getCredentialByTokenId(uint256 tokenId) external view returns (Credential memory) {
        _requireOwned(tokenId);
        return _credentials[tokenId];
    }

    /**
     * @notice Checks revocation status.
     */
    function isRevoked(string calldata credentialId) external view returns (bool) {
        if (!_usedCredentialIds[credentialId]) revert ErrCredentialNotFound(credentialId);
        return _credentials[_credentialIdToTokenId[credentialId]].isRevoked;
    }

    /**
     * @notice Checks if an address is an active authorized issuer.
     */
    function isAuthorizedIssuer(address issuer) external view returns (bool) {
        return authorizedIssuers[issuer].isActive;
    }

    /**
     * @notice Returns total count of credentials issued.
     */
    function totalCredentialsIssued() external view returns (uint256) {
        return _allTokenIds.length;
    }

    /**
     * @notice Returns ERC-165 interface support including ERC-5192.
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        virtual
        override(ERC721)
        returns (bool)
    {
        return interfaceId == type(IERC5192).interfaceId || super.supportsInterface(interfaceId);
    }
}
