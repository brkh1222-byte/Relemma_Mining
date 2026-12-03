// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerMilestone} from "./LedgerMilestone.sol";
import "./LedgerTypes.sol";

abstract contract LedgerViews is LedgerMilestone {
    function conditions() external view returns (Conditions memory) {
        return Conditions({
            metres: totalSignedCm >= terms.requiredCm,
            received: samplesDispatched > 0 && samplesReceived == samplesDispatched,
            assayed: samplesCertified == samplesDispatched,
            qc: batches.length > 0 && batchesPassing == batches.length,
            accepted: status == Status.ReadyToFund || status == Status.Funded
        });
    }

    function summary() external view returns (Summary memory s) {
        s.parties = parties;
        s.licenceNo = terms.licenceNo;
        s.requiredCm = terms.requiredCm;
        s.token = address(terms.token);
        s.amount = terms.amount;
        s.totalSignedCm = totalSignedCm;
        s.totalClaimedCm = totalClaimedCm;
        s.samplesDispatched = samplesDispatched;
        s.samplesReceived = samplesReceived;
        s.samplesCertified = samplesCertified;
        s.batchesPassing = batchesPassing;
        s.batchCount = uint16(batches.length);
        s.holeCount = uint16(holes.length);
        s.shiftCount = uint32(shifts.length);
        s.journalLength = journal.length;
        s.status = status;
        s.revision = revision;
        s.escrowFunded = escrowFunded;
        s.submittedAt = submittedAt;
        s.acceptedAt = acceptedAt;
        s.fundedAt = fundedAt;
        s.submissionDocHash = submissionDocHash;
        s.acceptanceDocHash = acceptanceDocHash;
        s.acceptedRevision = acceptedRevision;
        s.snapshot = snapshot;
    }

    function getHoles() external view returns (Hole[] memory) { return holes; }

    function getBatches() external view returns (Batch[] memory) { return batches; }

    function getCertificates(uint16 batchId) external view returns (Certificate[] memory) {
        return certs[batchId];
    }

    function getShifts(uint256 from, uint256 count) external view returns (Shift[] memory out) {
        uint256 n = shifts.length;
        if (from >= n) return out;
        if (from + count > n) count = n - from;
        out = new Shift[](count);
        for (uint256 i; i < count; i++) out[i] = shifts[from + i];
    }

    function getJournal(uint256 from, uint256 count) external view returns (Entry[] memory out) {
        uint256 n = journal.length;
        if (from >= n) return out;
        if (from + count > n) count = n - from;
        out = new Entry[](count);
        for (uint256 i; i < count; i++) out[i] = journal[from + i];
    }

    function journalLength() external view returns (uint256) { return journal.length; }
}
