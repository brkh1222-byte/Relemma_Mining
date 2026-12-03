// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerBase} from "./LedgerBase.t.sol";
import "../src/ledger/LedgerTypes.sol";

contract LedgerAuthTest is LedgerBase {
    function _expectRole(Role r, address who) internal {
        vm.expectRevert(abi.encodeWithSelector(NotRole.selector, uint8(r)));
        vm.prank(who);
    }

    function test_geologistFunctions() public {
        string[] memory n = new string[](1);
        n[0] = "DH-01";
        _expectRole(Role.Geologist, contractor);
        ledger.registerHoles(n);
        _expectRole(Role.Geologist, lab);
        ledger.claimDepth(0, 1, H);
        _expectRole(Role.Geologist, contractor);
        ledger.dispatchBatch(_bi(0, 0, 1, 1));
        _expectRole(Role.Geologist, qp);
        ledger.submitForReview(H);
    }

    function test_contractorLabFunctions() public {
        ShiftInput[] memory a = new ShiftInput[](1);
        a[0] = _si(0, 0, 1);
        _expectRole(Role.Contractor, geologist);
        ledger.recordShifts(a);
        _expectRole(Role.Lab, geologist);
        ledger.receiveBatch(0, 1, H);
        _expectRole(Role.Lab, contractor);
        ledger.issueCertificate(0, _ci(1, true, ""));
    }

    function test_investorQpFunctions() public {
        _expectRole(Role.Investor, geologist);
        ledger.fundEscrow();
        _expectRole(Role.Qp, geologist);
        ledger.acceptMilestone(0, H);
        _expectRole(Role.Investor, qp);
        ledger.approveFunding();
    }

    function test_strangerRejectedEverywhere() public {
        _expectRole(Role.Investor, stranger);
        ledger.fundEscrow();
        _expectRole(Role.Qp, stranger);
        ledger.acceptMilestone(0, H);
    }
}
