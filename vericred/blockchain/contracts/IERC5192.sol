// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title EIP-5192: Minimal Soulbound NFTs
/// @notice Interface for Soulbound (non-transferable) tokens according to EIP-5192.
interface IERC5192 {
    /// @notice Emitted when the locking status of a token changes to locked.
    /// @dev If a token is minted and is locked, this event should be emitted.
    /// @param tokenId The identifier for a token.
    event Locked(uint256 tokenId);

    /// @notice Emitted when the locking status of a token changes to unlocked.
    /// @dev If a token is minted and is unlocked, this event should be emitted.
    /// @param tokenId The identifier for a token.
    event Unlocked(uint256 tokenId);

    /// @notice Returns the locking status of an Soulbound Token
    /// @dev SBTs assigned to an owner are considered locked.
    /// @param tokenId The identifier for an NFT.
    /// @return Returns the locking status (true for Soulbound).
    function locked(uint256 tokenId) external view returns (bool);
}
