// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Vm} from "forge-std/Vm.sol";
import {LedgerBase} from "./LedgerBase.t.sol";
import "../src/ledger/LedgerTypes.sol";

contract LedgerRecordsTest is LedgerBase {
    function setUp() public override {
        super.setUp();
        _holes(2);
    }

    function test_shiftsContiguousAndTotals() public {
        _shift(0, 0, 3000);
        _shift(0, 3000, 6500);
        _shift(1, 0, 1000);
        assertEq(ledger.totalSignedCm(), 7500);
        assertEq(ledger.getHoles()[0].signedCm, 6500);
        assertEq(ledger.getShifts(0, 10).length, 3);
    }

    function test_shiftGapReverts() public {
        _shift(0, 0, 3000);
        vm.expectRevert(abi.encodeWithSelector(NotContiguous.selector, 0, 3000));
        _shift(0, 3500, 4000);
    }

    function test_shiftOverlapReverts() public {
        _shift(0, 0, 3000);
        vm.expectRevert(abi.encodeWithSelector(NotContiguous.selector, 0, 3000));
        _shift(0, 2000, 4000);
    }

    function _mismatchSeen(Vm.Log[] memory logs) internal pure returns (bool) {
        for (uint256 i; i < logs.length; i++) {
            if (logs[i].topics[0] == DepthMismatch.selector) return true;
        }
        return false;
    }

    function test_claimMismatchEventOnlyWhenDifferent() public {
        _shift(0, 0, 3000);
        vm.recordLogs();
        vm.prank(geologist);
        ledger.claimDepth(0, 3000, H);
        assertFalse(_mismatchSeen(vm.getRecordedLogs()));
        vm.expectEmit(true, false, false, true);
        emit DepthMismatch(0, 5000, 3000);
        vm.prank(geologist);
        ledger.claimDepth(0, 5000, H);
        assertEq(ledger.totalClaimedCm(), 5000);
    }

    function test_claimFlagInJournalRefB() public {
        _shift(0, 0, 3000);
        vm.prank(geologist);
        ledger.claimDepth(0, 5000, H);
        Entry[] memory e = ledger.getJournal(ledger.journalLength() - 1, 1);
        assertEq(e[0].kind, 3);
        assertEq(e[0].refB, 1);
    }

    function test_dispatchBeyondSignedDepthReverts() public {
        _shift(0, 0, 3000);
        _dispatch(0, 0, 3000, 5);
        vm.expectRevert(SamplesBeyondSignedDepth.selector);
        _dispatch(0, 2000, 3001, 5);
    }
}
