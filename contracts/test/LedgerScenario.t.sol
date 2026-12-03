// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerSeeded} from "./LedgerSeeded.t.sol";
import "../src/ledger/LedgerTypes.sol";

/// @notice Section 5 demo dataset, start state then the live fixes.
contract LedgerScenarioTest is LedgerSeeded {
    function _c() internal view returns (Conditions memory) {
        return ledger.conditions();
    }

    function test_fullScenario() public {
        _seed();
        assertEq(ledger.totalSignedCm(), 287000);
        assertEq(ledger.totalClaimedCm(), 305000);
        assertEq(ledger.samplesReceived(), 450);
        assertEq(ledger.samplesCertified(), 410);
        assertEq(ledger.batchesPassing(), 5);
        assertEq(uint8(ledger.status()), uint8(Status.UnderReview));
        Conditions memory c = _c();
        assertTrue(c.received && !c.metres && !c.assayed && !c.qc && !c.accepted);
        uint64 r = ledger.revision();
        vm.expectRevert(ConditionsNotMet.selector);
        vm.prank(qp);
        ledger.acceptMilestone(r, H);

        for (uint32 f = 33000; f < 51000; f += 3000) _shift(5, f, f + 3000);
        c = _c();
        assertEq(ledger.totalSignedCm(), 305000);
        assertTrue(c.metres && c.received && !c.assayed && !c.qc && !c.accepted);

        _cert(5, 40, true, "");
        c = _c();
        assertTrue(c.metres && c.received && c.assayed && c.qc && !c.accepted);
        assertTrue(ledger.dataConditionsMet());

        uint64 r2 = ledger.revision();
        vm.prank(qp);
        ledger.acceptMilestone(r2, H);
        assertTrue(_c().accepted);
        vm.prank(investor);
        ledger.approveFunding();
        assertTrue(_c().accepted);
        assertEq(token.balanceOf(geologist), AMOUNT);
        assertEq(uint8(ledger.status()), uint8(Status.Funded));
    }
}
