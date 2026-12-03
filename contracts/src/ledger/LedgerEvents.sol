// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface LedgerEvents {
    event HoleRegistered(uint16 indexed holeId, address indexed actor, string name);
    event ShiftRecorded(uint16 indexed holeId, address indexed actor, uint32 fromCm, uint32 toCm, bytes32 docHash);
    event DepthClaimed(uint16 indexed holeId, address indexed actor, uint32 claimedCm, bytes32 docHash);
    event DepthMismatch(uint16 indexed holeId, uint32 claimedCm, uint32 signedCm);
    event BatchDispatched(uint16 indexed batchId, address indexed actor, uint16 dispatched, bytes32 docHash);
    event BatchReceived(uint16 indexed batchId, address indexed actor, uint16 received, bytes32 docHash);
    event CertificateIssued(uint16 indexed batchId, address indexed actor, uint8 version, bool qcPass, bytes32 docHash);
    event CertificateSuperseded(uint16 indexed batchId, uint8 oldVersion, uint8 newVersion, string reason);
    event EscrowFunded(address indexed actor, uint256 amount);
    event MilestoneSubmitted(
        address indexed actor, uint32 signedCm, uint32 claimedCm, uint32 dispatched,
        uint32 received, uint32 certified, uint16 batches, uint16 passing
    );
    event MilestoneReady(address indexed actor, uint64 revision, bytes32 docHash);
    event MilestoneReopened(uint64 revision);
    event FundingApproved(address indexed actor, address indexed company, uint256 amount);
}
