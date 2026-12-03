// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {MockMNT} from "../src/MockMNT.sol";
import {MilestoneLedger} from "../src/MilestoneLedger.sol";
import "../src/ledger/LedgerTypes.sol";
import {LedgerErrors} from "../src/ledger/LedgerErrors.sol";
import {LedgerEvents} from "../src/ledger/LedgerEvents.sol";

abstract contract LedgerBase is Test, LedgerErrors, LedgerEvents {
    uint256 constant AMOUNT = 1_500_000_000e18;
    bytes32 constant H = keccak256("doc");
    MockMNT token;
    MilestoneLedger ledger;
    address contractor = makeAddr("contractor");
    address geologist = makeAddr("geologist");
    address lab = makeAddr("lab");
    address qp = makeAddr("qp");
    address investor = makeAddr("investor");
    address stranger = makeAddr("stranger");

    function setUp() public virtual {
        token = new MockMNT();
        Parties memory p = Parties(contractor, geologist, lab, qp, investor, geologist);
        ledger = new MilestoneLedger(p, Terms("XV-999001", 300000, IERC20(address(token)), AMOUNT), "https://app.example/record");
        token.mint(investor, AMOUNT);
        vm.prank(investor);
        token.approve(address(ledger), AMOUNT);
    }

    function _holes(uint256 n) internal {
        string[] memory names = new string[](n);
        for (uint256 i; i < n; i++) names[i] = string.concat("DH-0", vm.toString(i + 1));
        vm.prank(geologist);
        ledger.registerHoles(names);
    }

    function _si(uint16 h, uint32 f, uint32 t) internal pure returns (ShiftInput memory) {
        return ShiftInput(h, 20260601, 1, f, t, H);
    }

    function _shift(uint16 h, uint32 f, uint32 t) internal {
        ShiftInput[] memory a = new ShiftInput[](1);
        a[0] = _si(h, f, t);
        vm.prank(contractor);
        ledger.recordShifts(a);
    }

    function _bi(uint16 h, uint32 f, uint32 t, uint16 n) internal pure returns (BatchInput memory) {
        return BatchInput("B", h, f, t, n, H, H);
    }

    function _dispatch(uint16 h, uint32 f, uint32 t, uint16 n) internal {
        vm.prank(geologist);
        ledger.dispatchBatch(_bi(h, f, t, n));
    }

    function _receive(uint16 id, uint16 n) internal {
        vm.prank(lab);
        ledger.receiveBatch(id, n, H);
    }

    function _ci(uint16 n, bool pass, string memory reason) internal pure returns (CertInput memory) {
        return CertInput("RL-1", n, H, H, 2, 1, 1, pass ? 0 : 1, pass, reason);
    }

    function _cert(uint16 id, uint16 n, bool pass, string memory reason) internal {
        vm.prank(lab);
        ledger.issueCertificate(id, _ci(n, pass, reason));
    }

    /// @dev one hole, 3000 m signed, one batch of 10 received and certified
    function _readyData() internal {
        _holes(1);
        _shift(0, 0, 300000);
        _dispatch(0, 0, 300000, 10);
        _receive(0, 10);
        _cert(0, 10, true, "");
    }

    function _submitAndAccept() internal {
        vm.prank(investor);
        ledger.fundEscrow();
        vm.prank(geologist);
        ledger.submitForReview(H);
        uint64 r = ledger.revision();
        vm.prank(qp);
        ledger.acceptMilestone(r, H);
    }
}
