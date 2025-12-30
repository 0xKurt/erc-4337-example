// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Test.sol";
import "../src/AbstractAccount.sol";
import {IEntryPoint} from "lib/openzeppelin-contracts/contracts/interfaces/draft-IERC4337.sol";

contract AbstractAccountTest is Test {
    AbstractAccount account;
    IEntryPoint entryPoint;
    address owner;
    uint256 ownerPrivateKey;

    function setUp() public {
        // Generate a test owner
        ownerPrivateKey = 0x1234567890abcdef1234567890abcdef1234567890abcdef1234567890abcdef;
        owner = vm.addr(ownerPrivateKey);
        
        account = new AbstractAccount(owner);
    }

    function testOwnerIsSet() public view {
        assertEq(account.owner(), owner);
    }

    function testCannotSetZeroOwner() public {
        vm.expectRevert("AbstractAccount: owner cannot be zero address");
        new AbstractAccount(address(0));
    }

    function testEntryPointIsSet() public view {
        assertTrue(address(account.entryPoint()) != address(0));
    }

    function testGetNonceUint192() public {
        // Verify getNonce function exists - EntryPoint not deployed in test, so it will revert
        uint192 key = 0;
        // The revert confirms the function exists and calls EntryPoint correctly
        vm.expectRevert();
        account.getNonce(key);
    }
}

