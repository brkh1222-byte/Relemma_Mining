// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerBase} from "./LedgerBase.t.sol";
import "../src/ledger/LedgerTypes.sol";

contract LedgerFlowTest is LedgerBase {
    function test_acceptRevertsWhileConditionsUnmet() public {
        _holes(1);
        _shift(0, 0, 100000);
        vm.prank(geologist);
        ledger.submitForReview(H);
        uint64 r = ledger.revision();
        vm.expectRevert(ConditionsNotMet.selector);
        vm.prank(qp);
        ledger.acceptMilestone(r, H);
    }

    function test_acceptRevertsOnStaleRevision() public {
        _readyData();
        vm.prank(geologist);
        ledger.submitForReview(H);
        uint64 old = ledger.revision();
        _cert(0, 10, true, "again");
        vm.expectRevert(abi.encodeWithSelector(StaleRevision.selector, old + 1));
        vm.prank(qp);
        ledger.acceptMilestone(old, H);
    }

    function test_acceptRevertsBeforeSubmission() public {
        _readyData();
        uint64 r = ledger.revision();
        vm.expectRevert(abi.encodeWithSelector(WrongStatus.selector, 0));
        vm.prank(qp);
        ledger.acceptMilestone(r, H);
    }

    function test_newCertAfterAcceptanceReopens() public {
        _readyData();
        _submitAndAccept();
        assertEq(uint8(ledger.status()), uint8(Status.ReadyToFund));
        vm.expectEmit(false, false, false, true);
        emit MilestoneReopened(ledger.revision() + 1);
        _cert(0, 10, true, "typo fix");
        assertEq(uint8(ledger.status()), uint8(Status.UnderReview));
        assertEq(ledger.acceptedRevision(), 0);
        assertFalse(ledger.conditions().accepted);
    }

    function test_approveRevertsBeforeReady() public {
        _readyData();
        vm.prank(investor);
        ledger.fundEscrow();
        vm.expectRevert(abi.encodeWithSelector(WrongStatus.selector, 0));
        vm.prank(investor);
        ledger.approveFunding();
    }

    function test_approveMovesExactAmount() public {
        _readyData();
        _submitAndAccept();
        assertEq(token.balanceOf(address(ledger)), AMOUNT);
        vm.prank(investor);
        ledger.approveFunding();
        assertEq(token.balanceOf(address(ledger)), 0);
        assertEq(token.balanceOf(geologist), AMOUNT);
        assertEq(uint8(ledger.status()), uint8(Status.Funded));
    }

    function test_funded_blocksAllRecordWrites() public {
        _readyData();
        _submitAndAccept();
        vm.prank(investor);
        ledger.approveFunding();
        ShiftInput[] memory a = new ShiftInput[](1);
        a[0] = _si(0, 300000, 301000);
        vm.startPrank(contractor);
        vm.expectRevert(MilestoneClosed.selector);
        ledger.recordShifts(a);
        vm.stopPrank();
        vm.startPrank(geologist);
        vm.expectRevert(MilestoneClosed.selector);
        ledger.claimDepth(0, 1, H);
        vm.expectRevert(MilestoneClosed.selector);
        ledger.dispatchBatch(_bi(0, 0, 1, 1));
        vm.stopPrank();
        vm.startPrank(lab);
        vm.expectRevert(MilestoneClosed.selector);
        ledger.receiveBatch(0, 1, H);
        vm.expectRevert(MilestoneClosed.selector);
        ledger.issueCertificate(0, _ci(1, true, "x"));
        vm.stopPrank();
    }
}
