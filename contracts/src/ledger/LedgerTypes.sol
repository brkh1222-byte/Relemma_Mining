// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

enum Status { Open, UnderReview, ReadyToFund, Funded }
enum Role { None, Contractor, Geologist, Lab, Qp, Investor }

struct Parties {
    address contractor; address geologist; address lab;
    address qp; address investor; address company;
}
struct Terms { string licenceNo; uint32 requiredCm; IERC20 token; uint256 amount; }

struct Hole { string name; uint32 claimedCm; uint32 signedCm; bytes32 claimDocHash; }
struct Shift {
    uint16 holeId; uint32 date; uint8 shiftNo; uint32 fromCm; uint32 toCm;
    bytes32 docHash; uint64 recordedAt;
}
struct Batch {
    string batchNo; uint16 holeId; uint32 fromCm; uint32 toCm;
    uint16 dispatched; uint16 received;
    bytes32 samplesRoot; bytes32 dispatchDocHash; bytes32 receiptDocHash;
    uint64 dispatchedAt; uint64 receivedAt; uint8 certVersions;
}
struct Certificate {
    string certNo; uint8 version; uint16 sampleCount;
    bytes32 resultsRoot; bytes32 docHash;
    uint8 qcStandards; uint8 qcBlanks; uint8 qcDuplicates; uint8 qcFailures; bool qcPass;
    string reason;
    uint64 issuedAt;
}
struct Entry { uint8 kind; address actor; uint64 time; uint32 refA; uint32 refB; bytes32 docHash; }

struct ShiftInput {
    uint16 holeId; uint32 date; uint8 shiftNo; uint32 fromCm; uint32 toCm; bytes32 docHash;
}
struct BatchInput {
    string batchNo; uint16 holeId; uint32 fromCm; uint32 toCm; uint16 dispatched;
    bytes32 samplesRoot; bytes32 dispatchDocHash;
}
struct CertInput {
    string certNo; uint16 sampleCount; bytes32 resultsRoot; bytes32 docHash;
    uint8 qcStandards; uint8 qcBlanks; uint8 qcDuplicates; uint8 qcFailures; bool qcPass;
    string reason;
}

/// @dev Totals captured at submitForReview (used by the impact counters).
struct Snapshot {
    uint32 signedCm; uint32 claimedCm;
    uint32 dispatched; uint32 received; uint32 certified;
    uint16 batches; uint16 passing;
}

struct Conditions { bool metres; bool received; bool assayed; bool qc; bool accepted; }

struct Summary {
    Parties parties; string licenceNo; uint32 requiredCm; address token; uint256 amount;
    uint32 totalSignedCm; uint32 totalClaimedCm;
    uint32 samplesDispatched; uint32 samplesReceived; uint32 samplesCertified;
    uint16 batchesPassing; uint16 batchCount; uint16 holeCount; uint32 shiftCount;
    uint256 journalLength; Status status; uint64 revision; bool escrowFunded;
    uint64 submittedAt; uint64 acceptedAt; uint64 fundedAt;
    bytes32 submissionDocHash; bytes32 acceptanceDocHash; uint64 acceptedRevision;
    Snapshot snapshot;
}
