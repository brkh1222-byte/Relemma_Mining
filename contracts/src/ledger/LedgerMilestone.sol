// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerStorage} from "./LedgerStorage.sol";
import "./LedgerTypes.sol";

/// @notice Escrow, submission, independent acceptance and funding release.
abstract contract LedgerMilestone is LedgerStorage {
    function dataConditionsMet() public view returns (bool) {
        return totalSignedCm >= terms.requiredCm
            && samplesDispatched > 0 && samplesReceived == samplesDispatched
            && samplesCertified == samplesDispatched
            && batches.length > 0 && batchesPassing == batches.length;
    }

    function fundEscrow() external onlyRole(Role.Investor) {
        if (escrowFunded) revert AlreadyDone();
        escrowFunded = true;
        if (!terms.token.transferFrom(msg.sender, address(this), terms.amount)) revert TransferFailed();
        emit EscrowFunded(msg.sender, terms.amount);
        _journal(7, 0, 0, bytes32(0));
    }

    function submitForReview(bytes32 docHash) external onlyRole(Role.Geologist) {
        if (status != Status.Open) revert WrongStatus(uint8(status));
        status = Status.UnderReview;
        submittedAt = uint64(block.timestamp);
        submissionDocHash = docHash;
        Snapshot memory s = Snapshot(
            totalSignedCm, totalClaimedCm, samplesDispatched, samplesReceived,
            samplesCertified, uint16(batches.length), batchesPassing
        );
        snapshot = s;
        emit MilestoneSubmitted(
            msg.sender, s.signedCm, s.claimedCm, s.dispatched, s.received, s.certified, s.batches, s.passing
        );
        _journal(8, uint32(revision), 0, docHash);
    }

    function acceptMilestone(uint64 atRevision, bytes32 docHash) external onlyRole(Role.Qp) {
        if (status != Status.UnderReview) revert WrongStatus(uint8(status));
        if (atRevision != revision) revert StaleRevision(revision);
        if (!dataConditionsMet()) revert ConditionsNotMet();
        status = Status.ReadyToFund;
        acceptedAt = uint64(block.timestamp);
        acceptedRevision = atRevision;
        acceptanceDocHash = docHash;
        emit MilestoneReady(msg.sender, atRevision, docHash);
        _journal(9, uint32(atRevision), 0, docHash);
    }

    /// @dev Verified work record (token id 1) to the company, bound to this exact state.
    function _mintRecord() internal {
        recordStateHash = keccak256(abi.encode(
            terms.licenceNo, revision, totalSignedCm, samplesCertified, batches.length, acceptanceDocHash
        ));
        record.mint(parties.company);
    }

    function approveFunding() external onlyRole(Role.Investor) {
        if (status != Status.ReadyToFund) revert WrongStatus(uint8(status));
        if (!escrowFunded) revert EscrowMissing();
        status = Status.Funded;
        fundedAt = uint64(block.timestamp);
        if (!terms.token.transfer(parties.company, terms.amount)) revert TransferFailed();
        _mintRecord();
        emit FundingApproved(msg.sender, parties.company, terms.amount);
        _journal(10, 0, 0, bytes32(0));
    }
}
