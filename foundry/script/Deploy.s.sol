// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "forge-std/Script.sol";
import "../src/AbstractAccount.sol";

contract Deploy is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address ownerAddress = vm.envAddress("OWNER_ADDRESS");

        vm.startBroadcast(deployerPrivateKey);
        AbstractAccount account = new AbstractAccount(ownerAddress);
        vm.stopBroadcast();

        console.log("==========================================");
        console.log("AbstractAccount deployed successfully!");
        console.log("Account address:", address(account));
        console.log("Owner address:", ownerAddress);
        console.log("EntryPoint address:", address(account.entryPoint()));
        console.log("==========================================");
    }
}

