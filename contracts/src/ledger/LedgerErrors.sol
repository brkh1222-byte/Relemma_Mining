// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface LedgerErrors {
    error NotRole(uint8 expected);
    error NotContiguous(uint16 holeId, uint32 expectedFromCm);
    error SamplesBeyondSignedDepth();
    error ReasonRequired();
    error ConditionsNotMet();
    error StaleRevision(uint64 current);
    error WrongStatus(uint8 current);
    error MilestoneClosed();
    // extra, for input checks the spec leaves implicit
    error UnknownId();
    error InvalidInput();
    error AlreadyDone();
    error NotReceived();
    error EscrowMissing();
    error TransferFailed();
}
