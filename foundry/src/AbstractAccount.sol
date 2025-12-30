// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Account} from "lib/openzeppelin-contracts/contracts/account/Account.sol";
import {IEntryPoint} from "lib/openzeppelin-contracts/contracts/interfaces/draft-IERC4337.sol";
import {ECDSA} from "lib/openzeppelin-contracts/contracts/utils/cryptography/ECDSA.sol";
import {MessageHashUtils} from "lib/openzeppelin-contracts/contracts/utils/cryptography/MessageHashUtils.sol";

/// @title AbstractAccount
/// @notice Minimal ERC-4337 smart account with ECDSA signature validation
contract AbstractAccount is Account {
    using ECDSA for bytes32;

    address public immutable owner;

    constructor(address _owner) {
        require(_owner != address(0), "AbstractAccount: owner cannot be zero address");
        owner = _owner;
    }

    /// @notice Validates signature - recovered address must match owner
    function _rawSignatureValidation(
        bytes32 hash,
        bytes calldata signature
    ) internal view override returns (bool) {
        bytes32 ethSignedHash = MessageHashUtils.toEthSignedMessageHash(hash);
        address recovered = ECDSA.recover(ethSignedHash, signature);
        return recovered == owner;
    }

    /// @notice Returns the entry point address (EntryPoint v0.7)
    function entryPoint() public view virtual override returns (IEntryPoint) {
        return IEntryPoint(0x0000000071727De22E5E9d8BAf0edAc6f37da032);
    }

    /// @notice Returns the account nonce for a given key
    function getNonce(uint192 key) public view override returns (uint256) {
        return entryPoint().getNonce(address(this), key);
    }

    /// @notice Executes a single call (only EntryPoint or self)
    function execute(address to, uint256 value, bytes calldata data) external onlyEntryPointOrSelf {
        (bool success, bytes memory returnData) = to.call{value: value}(data);
        if (!success) {
            assembly {
                revert(add(returnData, 0x20), mload(returnData))
            }
        }
    }

    /// @notice Executes a batch of calls (only EntryPoint or self)
    function executeBatch(
        address[] calldata to,
        uint256[] calldata value,
        bytes[] calldata data
    ) external onlyEntryPointOrSelf {
        require(
            to.length == value.length && to.length == data.length,
            "AbstractAccount: array length mismatch"
        );

        for (uint256 i = 0; i < to.length; i++) {
            (bool success, bytes memory returnData) = to[i].call{value: value[i]}(data[i]);
            if (!success) {
                assembly {
                    revert(add(returnData, 0x20), mload(returnData))
                }
            }
        }
    }
}

