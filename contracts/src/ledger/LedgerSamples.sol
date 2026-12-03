// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerStorage} from "./LedgerStorage.sol";
import "./LedgerTypes.sol";

/// @notice Sample batches (geologist, lab receipt) and assay certificates (lab).
abstract contract LedgerSamples is LedgerStorage {
    function dispatchBatch(BatchInput calldata b) external onlyRole(Role.Geologist) notClosed {
        if (b.holeId >= holes.length) revert UnknownId();
        if (b.toCm > holes[b.holeId].signedCm) revert SamplesBeyondSignedDepth();
        if (b.dispatched == 0 || b.toCm <= b.fromCm) revert InvalidInput();
        uint16 id = uint16(batches.length);
        batches.push(Batch(
            b.batchNo, b.holeId, b.fromCm, b.toCm, b.dispatched, 0,
            b.samplesRoot, b.dispatchDocHash, bytes32(0), uint64(block.timestamp), 0, 0
        ));
        samplesDispatched += b.dispatched;
        emit BatchDispatched(id, msg.sender, b.dispatched, b.dispatchDocHash);
        _journal(4, id, b.holeId, b.dispatchDocHash);
        _touch();
    }

    function receiveBatch(uint16 batchId, uint16 received, bytes32 docHash)
        external onlyRole(Role.Lab) notClosed
    {
        if (batchId >= batches.length) revert UnknownId();
        Batch storage b = batches[batchId];
        if (b.receivedAt != 0) revert AlreadyDone();
        if (received > b.dispatched) revert InvalidInput();
        b.received = received;
        b.receiptDocHash = docHash;
        b.receivedAt = uint64(block.timestamp);
        samplesReceived += received;
        emit BatchReceived(batchId, msg.sender, received, docHash);
        _journal(5, batchId, received, docHash);
        _touch();
    }

    function issueCertificate(uint16 batchId, CertInput calldata c)
        external onlyRole(Role.Lab) notClosed
    {
        if (batchId >= batches.length) revert UnknownId();
        Batch storage b = batches[batchId];
        if (b.receivedAt == 0) revert NotReceived();
        if (c.sampleCount > b.received) revert InvalidInput();
        uint8 version = b.certVersions + 1;
        Certificate[] storage list = certs[batchId];
        if (version > 1) {
            if (bytes(c.reason).length == 0) revert ReasonRequired();
            Certificate storage old = list[version - 2];
            samplesCertified -= old.sampleCount;
            if (old.qcPass) batchesPassing--;
            emit CertificateSuperseded(batchId, version - 1, version, c.reason);
        }
        samplesCertified += c.sampleCount;
        if (c.qcPass) batchesPassing++;
        b.certVersions = version;
        list.push(Certificate(
            c.certNo, version, c.sampleCount, c.resultsRoot, c.docHash,
            c.qcStandards, c.qcBlanks, c.qcDuplicates, c.qcFailures, c.qcPass,
            c.reason, uint64(block.timestamp)
        ));
        emit CertificateIssued(batchId, msg.sender, version, c.qcPass, c.docHash);
        _journal(6, batchId, version, c.docHash);
        _touch();
    }
}
