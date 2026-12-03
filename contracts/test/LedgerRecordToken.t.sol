// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerBase} from "./LedgerBase.t.sol";
import {WorkRecord} from "../src/WorkRecord.sol";

/// @notice Test 13: the work record token (spec 7.4).
contract LedgerRecordTokenTest is LedgerBase {
    function test_tokenOnlyAfterFundingOwnedByCompany() public {
        _readyData();
        WorkRecord rec = ledger.record();
        _submitAndAccept();
        vm.expectRevert();
        rec.ownerOf(1);
        vm.prank(investor);
        ledger.approveFunding();
        assertEq(rec.ownerOf(1), geologist);
        assertEq(rec.tokenURI(1), "https://app.example/record");
        assertTrue(ledger.recordStateHash() != bytes32(0));
    }

    function test_transferReverts() public {
        _readyData();
        _submitAndAccept();
        vm.prank(investor);
        ledger.approveFunding();
        WorkRecord rec = ledger.record();
        vm.expectRevert(WorkRecord.NonTransferable.selector);
        vm.prank(geologist);
        rec.transferFrom(geologist, stranger, 1);
    }

    function test_onlyLedgerMints() public {
        WorkRecord rec = ledger.record();
        vm.expectRevert(WorkRecord.OnlyLedger.selector);
        vm.prank(stranger);
        rec.mint(stranger);
    }
}
