// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerRecords} from "./ledger/LedgerRecords.sol";
import {LedgerSamples} from "./ledger/LedgerSamples.sol";
import {LedgerViews} from "./ledger/LedgerViews.sol";
import "./ledger/LedgerTypes.sol";
import {WorkRecord} from "./WorkRecord.sol";

/// @notice One licence, one milestone. Each party signs its own records;
/// the contract checks the milestone conditions and releases the escrow.
contract MilestoneLedger is LedgerRecords, LedgerSamples, LedgerViews {
    constructor(Parties memory p, Terms memory t, string memory recordUrl) {
        parties = p;
        terms = t;
        record = new WorkRecord(address(this), recordUrl);
    }
}
