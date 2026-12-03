// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {LedgerBase} from "./LedgerBase.t.sol";
import "../src/ledger/LedgerTypes.sol";

contract LedgerCertsTest is LedgerBase {
    function setUp() public override {
        super.setUp();
        _holes(1);
        _shift(0, 0, 10000);
        _dispatch(0, 0, 10000, 10);
    }

    function test_receiveMoreThanDispatchedReverts() public {
        vm.expectRevert(InvalidInput.selector);
        _receive(0, 11);
    }

    function test_secondReceiptReverts() public {
        _receive(0, 10);
        vm.expectRevert(AlreadyDone.selector);
        _receive(0, 10);
        assertEq(ledger.samplesReceived(), 10);
    }

    function test_certBeforeReceiptReverts() public {
        vm.expectRevert(NotReceived.selector);
        _cert(0, 10, true, "");
    }

    function test_v1NoReasonOkV2NoReasonReverts() public {
        _receive(0, 10);
        _cert(0, 10, false, "");
        assertEq(ledger.batchesPassing(), 0);
        vm.expectRevert(ReasonRequired.selector);
        _cert(0, 10, true, "");
    }

    function test_v2ReplacesTotalsAndKeepsV1() public {
        _receive(0, 10);
        _cert(0, 10, false, "");
        vm.expectEmit(true, false, false, true);
        emit CertificateSuperseded(0, 1, 2, "re-assay");
        _cert(0, 8, true, "re-assay");
        assertEq(ledger.samplesCertified(), 8);
        assertEq(ledger.batchesPassing(), 1);
        Certificate[] memory c = ledger.getCertificates(0);
        assertEq(c.length, 2);
        assertFalse(c[0].qcPass);
        assertEq(c[0].sampleCount, 10);
        assertEq(c[1].reason, "re-assay");
        assertEq(ledger.getBatches()[0].certVersions, 2);
    }
}
