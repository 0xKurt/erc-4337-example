import { useState, useEffect } from "react";
import { useReadContract } from "wagmi";
import type { Address } from "viem";

const ACCOUNT_ABI = [
  {
    inputs: [],
    name: "owner",
    outputs: [{ internalType: "address", name: "", type: "address" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

export function useAccountOwner(
  accountAddress: `0x${string}` | undefined,
  connectedAddress: Address | undefined,
  isConnected: boolean
) {
  const [isOwner, setIsOwner] = useState<boolean | null>(null);
  const [isValidating, setIsValidating] = useState(false);

  const { data: ownerAddress } = useReadContract({
    address: accountAddress,
    abi: ACCOUNT_ABI,
    functionName: "owner",
    query: {
      enabled: isConnected && !!accountAddress,
    },
  });

  useEffect(() => {
    if (isConnected && connectedAddress && ownerAddress) {
      setIsValidating(true);
      const matches = connectedAddress.toLowerCase() === (ownerAddress as string).toLowerCase();
      setIsOwner(matches);
      setIsValidating(false);
    } else if (!isConnected) {
      setIsOwner(null);
    }
  }, [isConnected, connectedAddress, ownerAddress]);

  return {
    isOwner,
    isValidating,
    ownerAddress: ownerAddress as Address | undefined,
  };
}

