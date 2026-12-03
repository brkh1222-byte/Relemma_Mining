// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";

/// @notice Verified work record for one licence milestone. Minted once by the
/// ledger on funding. Non-transferable: the record belongs to the licence.
/// It is not a share in the licence and not a security.
contract WorkRecord is ERC721 {
    uint256 public constant TOKEN_ID = 1;
    address public immutable ledger;
    string private _uri;

    error NonTransferable();
    error OnlyLedger();

    constructor(address ledger_, string memory uri_) ERC721("Relemma Verified Work Record", "RWR") {
        ledger = ledger_;
        _uri = uri_;
    }

    function mint(address to) external {
        if (msg.sender != ledger) revert OnlyLedger();
        _mint(to, TOKEN_ID);
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return _uri;
    }

    /// @dev Only minting (from == 0) is allowed.
    function _update(address to, uint256 tokenId, address auth) internal override returns (address) {
        if (_ownerOf(tokenId) != address(0)) revert NonTransferable();
        return super._update(to, tokenId, auth);
    }
}
