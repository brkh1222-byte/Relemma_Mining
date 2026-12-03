// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "./LedgerTypes.sol";
import {LedgerErrors} from "./LedgerErrors.sol";
import {LedgerEvents} from "./LedgerEvents.sol";
import {WorkRecord} from "../WorkRecord.sol";

abstract contract LedgerStorage is LedgerErrors, LedgerEvents {
    Parties public parties;
    Terms public terms;

    Hole[] internal holes;
    Shift[] internal shifts;
    Batch[] internal batches;
    mapping(uint16 batchId => Certificate[]) internal certs; // index = version - 1
    Entry[] internal journal;

    uint32 public totalSignedCm;
    uint32 public totalClaimedCm;
    uint32 public samplesDispatched;
    uint32 public samplesReceived;
    uint32 public samplesCertified;
    uint16 public batchesPassing;

    Status public status;
    uint64 public revision;
    bool public escrowFunded;
    uint64 public submittedAt;
    uint64 public acceptedAt;
    uint64 public fundedAt;
    bytes32 public submissionDocHash;
    bytes32 public acceptanceDocHash;
    uint64 public acceptedRevision;
    Snapshot internal snapshot;
    WorkRecord public record;
    bytes32 public recordStateHash;

    modifier onlyRole(Role r) {
        address a = r == Role.Contractor ? parties.contractor
            : r == Role.Geologist ? parties.geologist
            : r == Role.Lab ? parties.lab
            : r == Role.Qp ? parties.qp : parties.investor;
        if (msg.sender != a) revert NotRole(uint8(r));
        _;
    }

    modifier notClosed() {
        if (status == Status.Funded) revert MilestoneClosed();
        _;
    }

    /// @dev Called by every record-writing function. Bumps the revision and
    /// reopens an accepted milestone so the QP signature binds to an exact state.
    function _touch() internal {
        revision++;
        if (status == Status.ReadyToFund) {
            status = Status.UnderReview;
            acceptedAt = 0;
            acceptedRevision = 0;
            acceptanceDocHash = bytes32(0);
            emit MilestoneReopened(revision);
        }
    }

    function _journal(uint8 kind, uint32 refA, uint32 refB, bytes32 docHash) internal {
        journal.push(Entry(kind, msg.sender, uint64(block.timestamp), refA, refB, docHash));
    }
}
