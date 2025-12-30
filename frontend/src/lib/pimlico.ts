import { createClient, http, type Address, type Hex } from "viem";
import { sepolia } from "viem/chains";
import { bundlerActions, ENTRYPOINT_ADDRESS_V07, getUserOperationHash, type UserOperation } from "permissionless";
import { pimlicoBundlerActions } from "permissionless/actions/pimlico";
import { encodeFunctionData } from "viem";

export function createPimlicoBundlerClient() {
  const apiKey = import.meta.env.VITE_PIMLICO_API_KEY;
  if (!apiKey) {
    throw new Error("VITE_PIMLICO_API_KEY is not set in environment variables");
  }

  const bundlerUrl = `https://api.pimlico.io/v2/sepolia/rpc?apikey=${apiKey}`;

  return createClient({
    chain: sepolia,
    transport: http(bundlerUrl),
  })
    .extend(bundlerActions(ENTRYPOINT_ADDRESS_V07))
    .extend(pimlicoBundlerActions(ENTRYPOINT_ADDRESS_V07));
}

export function getUserOpHash(
  userOperation: UserOperation<"v0.7">,
  chainId: number
): Hex {
  return getUserOperationHash({
    userOperation,
    entryPoint: ENTRYPOINT_ADDRESS_V07,
    chainId,
  });
}

export function encodeExecuteCall(
  target: Address,
  value: bigint,
  data: Hex
): Hex {
  return encodeFunctionData({
    abi: [
      {
        inputs: [
          { name: "to", type: "address" },
          { name: "value", type: "uint256" },
          { name: "data", type: "bytes" },
        ],
        name: "execute",
        outputs: [],
        stateMutability: "nonpayable",
        type: "function",
      },
    ],
    functionName: "execute",
    args: [target, value, data],
  });
}

export function createEstimationSignature(): Hex {
  return "0x000000000000000000000000000000000000000000000000000000000000000100000000000000000000000000000000000000000000000000000000000000011b" as Hex;
}

