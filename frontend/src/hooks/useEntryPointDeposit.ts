import { useState, useEffect, useCallback } from "react";
import { usePublicClient } from "wagmi";
import { encodeFunctionData, parseEther } from "viem";
import type { WalletClient } from "viem";

const ENTRY_POINT_ADDRESS = "0x0000000071727De22E5E9d8BAf0edAc6f37da032" as const;

const ENTRY_POINT_ABI = [
  {
    name: "balanceOf",
    type: "function",
    inputs: [{ name: "account", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
    stateMutability: "view",
  },
  {
    name: "depositTo",
    type: "function",
    inputs: [{ name: "account", type: "address" }],
    outputs: [],
    stateMutability: "payable",
  },
] as const;

export function useEntryPointDeposit(
  accountAddress: `0x${string}` | undefined,
  walletClient: WalletClient | undefined,
  isConnected: boolean
) {
  const publicClient = usePublicClient();
  const [balance, setBalance] = useState<bigint | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDepositing, setIsDepositing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const checkBalance = useCallback(async () => {
    if (!accountAddress) {
      setBalance(null);
      return;
    }

    if (!publicClient) {
      setError("Public client not available");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const balance = await publicClient.readContract({
        address: ENTRY_POINT_ADDRESS,
        abi: ENTRY_POINT_ABI,
        functionName: "balanceOf",
        args: [accountAddress],
      }) as bigint;

      setBalance(balance);
    } catch (error: any) {
      setError(error.message || "Failed to check balance");
      setBalance(null);
    } finally {
      setIsLoading(false);
    }
  }, [accountAddress, publicClient]);

  const deposit = async (amount: bigint = parseEther("0.05")) => {
    if (!walletClient || !accountAddress || !walletClient.account) {
      throw new Error("Wallet or account address not available");
    }

    setIsDepositing(true);
    try {
      const hash = await walletClient.sendTransaction({
        account: walletClient.account,
        chain: walletClient.chain,
        to: ENTRY_POINT_ADDRESS,
        value: amount,
        data: encodeFunctionData({
          abi: ENTRY_POINT_ABI,
          functionName: "depositTo",
          args: [accountAddress],
        }),
      });

      if (!publicClient) {
        throw new Error("Public client not available");
      }
      
      // Try to wait for receipt, but don't fail if it times out
      // The transaction is already submitted, user can check it on Etherscan
      try {
        const receipt = await publicClient.waitForTransactionReceipt({ 
          hash,
          timeout: 120_000, // 2 minutes timeout
          retryCount: 20,
          retryDelay: 2_000,
        });

        if (receipt.status === "success") {
          await checkBalance();
          return { hash, success: true };
        } else {
          return { hash, success: false };
        }
      } catch (error: any) {
        // Transaction was submitted but receipt not found yet
        // Return success with hash so user can check on Etherscan
        if (error.name === "TransactionReceiptNotFoundError" || error.message?.includes("Timed out")) {
          return { hash, success: true, pending: true };
        }
        throw error;
      }
    } finally {
      setIsDepositing(false);
    }
  };

  useEffect(() => {
    if (isConnected && accountAddress) {
      checkBalance();
    } else {
      setBalance(null);
      setError(null);
    }
  }, [isConnected, accountAddress, checkBalance]);

  return {
    balance,
    isLoading,
    isDepositing,
    error,
    checkBalance,
    deposit,
    hasSufficientBalance: balance !== null && balance >= parseEther("0.01"),
  };
}

