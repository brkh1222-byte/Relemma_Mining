// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// @notice Mock stablecoin for the demo. The deployer can mint. Nothing else.
contract MockMNT is ERC20 {
    address public immutable minter;

    error NotMinter();

    constructor() ERC20("Mock Tugrug", "mMNT") {
        minter = msg.sender;
    }

    function mint(address to, uint256 amount) external {
        if (msg.sender != minter) revert NotMinter();
        _mint(to, amount);
    }
}
