// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerSeeded} from "./LedgerSeeded.t.sol";
import "../src/ledger/LedgerTypes.sol";

/// @notice Test 12: the five "try to cheat" attempts from the seeded start state.
contract LedgerCheatTest is LedgerSeeded {
    function setUp() public override {
        super.setUp();
        _seed();
    }

    function test_companyRecordsMetresItself() public {
        ShiftInput[] memory a = new ShiftInput[](1);
        a[0] = _si(5, 33000, 51000);
        vm.expectRevert(abi.encodeWithSelector(NotRole.selector, uint8(Role.Contractor)));
        vm.prank(geologist);
        ledger.recordShifts(a);
    }

    function test_companyDispatchesUndrilledCore() public {
        BatchInput memory b = _bi(5, 40000, 45000, 10);
        vm.expectRevert(SamplesBeyondSignedDepth.selector);
        vm.prank(geologist);
        ledger.dispatchBatch(b);
    }

    function test_contractorDoubleReportsInterval() public {
        ShiftInput[] memory a = new ShiftInput[](1);
        a[0] = _si(0, 49000, 52000);
        vm.expectRevert(abi.encodeWithSelector(NotContiguous.selector, 0, 52000));
        vm.prank(contractor);
        ledger.recordShifts(a);
    }

    function test_labReplacesCertificateWithoutReason() public {
        CertInput memory c = _ci(82, true, "");
        vm.expectRevert(ReasonRequired.selector);
        vm.prank(lab);
        ledger.issueCertificate(0, c);
    }

    function test_qpSignsEarly() public {
        uint64 r = ledger.revision();
        vm.expectRevert(ConditionsNotMet.selector);
        vm.prank(qp);
        ledger.acceptMilestone(r, H);
    }
}
