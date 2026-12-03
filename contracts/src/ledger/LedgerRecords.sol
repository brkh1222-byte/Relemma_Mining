// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerStorage} from "./LedgerStorage.sol";
import "./LedgerTypes.sol";

/// @notice Holes, drilling shifts and the company's depth claims.
abstract contract LedgerRecords is LedgerStorage {
    function registerHoles(string[] calldata names) external onlyRole(Role.Geologist) notClosed {
        if (status != Status.Open) revert WrongStatus(uint8(status));
        for (uint256 i; i < names.length; i++) {
            uint16 id = uint16(holes.length);
            holes.push(Hole(names[i], 0, 0, bytes32(0)));
            emit HoleRegistered(id, msg.sender, names[i]);
            _journal(1, id, 0, bytes32(0));
        }
    }

    function recordShifts(ShiftInput[] calldata items) external onlyRole(Role.Contractor) notClosed {
        for (uint256 i; i < items.length; i++) {
            ShiftInput calldata s = items[i];
            if (s.holeId >= holes.length) revert UnknownId();
            Hole storage h = holes[s.holeId];
            if (s.fromCm != h.signedCm) revert NotContiguous(s.holeId, h.signedCm);
            if (s.toCm <= s.fromCm) revert InvalidInput();
            h.signedCm = s.toCm;
            totalSignedCm += s.toCm - s.fromCm;
            shifts.push(Shift(s.holeId, s.date, s.shiftNo, s.fromCm, s.toCm, s.docHash, uint64(block.timestamp)));
            emit ShiftRecorded(s.holeId, msg.sender, s.fromCm, s.toCm, s.docHash);
            _journal(2, s.holeId, uint32(shifts.length - 1), s.docHash);
            _touch();
        }
    }

    function claimDepth(uint16 holeId, uint32 claimedCm, bytes32 docHash)
        external onlyRole(Role.Geologist) notClosed
    {
        if (holeId >= holes.length) revert UnknownId();
        Hole storage h = holes[holeId];
        totalClaimedCm = totalClaimedCm - h.claimedCm + claimedCm;
        h.claimedCm = claimedCm;
        h.claimDocHash = docHash;
        bool mismatch = claimedCm != h.signedCm;
        emit DepthClaimed(holeId, msg.sender, claimedCm, docHash);
        if (mismatch) emit DepthMismatch(holeId, claimedCm, h.signedCm);
        // refB = 1 when the claim was made while signedCm < claimedCm (impact counter)
        _journal(3, holeId, h.signedCm < claimedCm ? 1 : 0, docHash);
        _touch();
    }
}
