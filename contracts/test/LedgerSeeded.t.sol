// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerBase} from "./LedgerBase.t.sol";
import "../src/ledger/LedgerTypes.sol";

/// @notice Section 5/8 demo dataset, seeded to the stage start state.
abstract contract LedgerSeeded is LedgerBase {
    uint32[6] signed = [52000, 48000, 55000, 50000, 49000, 33000];
    uint16[6] samples = [82, 80, 85, 83, 80, 40];

    function _seed() internal {
        _holes(6);
        for (uint16 i; i < 6; i++) {
            _shift(i, 0, signed[i]);
            _dispatch(i, i == 5 ? 14000 : 0, i == 5 ? 30000 : signed[i], samples[i]);
            _receive(i, samples[i]);
        }
        for (uint16 i; i < 5; i++) _cert(i, samples[i], i != 2, "");
        _cert(2, 85, true, "CRM out of tolerance in v1; batch re-assayed");
        uint32[6] memory claims = [uint32(52000), 48000, 55000, 50000, 49000, 51000];
        for (uint16 i; i < 6; i++) {
            vm.prank(geologist);
            ledger.claimDepth(i, claims[i], H);
        }
        vm.prank(investor);
        ledger.fundEscrow();
        vm.prank(geologist);
        ledger.submitForReview(H);
    }
}
