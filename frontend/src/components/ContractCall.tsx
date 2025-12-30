import { useState } from "react";
import { useAccount, useWalletClient, usePublicClient } from "wagmi";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccountOwner } from "../hooks/useAccountOwner";
import { useEntryPointDeposit } from "../hooks/useEntryPointDeposit";
import { DepositSection } from "./DepositSection";
import { StatusDisplay } from "./StatusDisplay";
import { createPimlicoBundlerClient, getUserOpHash, encodeExecuteCall, createEstimationSignature } from "../lib/pimlico";
import { encodeFunctionData } from "viem";
import { sepolia } from "viem/chains";
import { DESTINATION_CONTRACT, FUNCTION_NAME, SHOUT_ABI, ENTRY_POINT_ADDRESS } from "../lib/constants";
import type { UserOperation } from "permissionless";

export function ContractCall() {
  const { address: connectedAddress, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const publicClient = usePublicClient();
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>("");

  const aaContractAddress = import.meta.env.VITE_AA_CONTRACT_ADDRESS as `0x${string}` | undefined;

  const { isOwner, isValidating } = useAccountOwner(
    aaContractAddress,
    connectedAddress,
    isConnected
  );

  const {
    balance: depositBalance,
    isLoading: checkingBalance,
    isDepositing,
    hasSufficientBalance,
    error: depositError,
    checkBalance,
    deposit: depositToEntryPoint,
  } = useEntryPointDeposit(aaContractAddress, walletClient, isConnected);

  const handleDeposit = async () => {
    if (!walletClient || !isConnected || isOwner === false) {
      setStatus("Error: Please connect your wallet and ensure you are the owner");
      return;
    }

    setLoading(true);
    setStatus("Depositing 0.05 ETH to EntryPoint...\n(Check your wallet)");

    try {
      const result = await depositToEntryPoint();
      const explorerUrl = `https://sepolia.etherscan.io/tx/${result.hash}`;
      if (result.success) {
        if ((result as any).pending) {
          setStatus(`Transaction submitted!\nHash: ${result.hash}\n\nWaiting for confirmation...\nYou can check it on Etherscan: ${explorerUrl}`);
          // Poll for balance update in background
          setTimeout(() => checkBalance(), 10_000);
        } else {
          setStatus(`✓ Deposit successful!\nTransaction: ${result.hash}\n\nView on Etherscan: ${explorerUrl}`);
        }
      } else {
        setStatus(`✗ Deposit failed. Transaction: ${result.hash}\n\nView on Etherscan: ${explorerUrl}`);
      }
    } catch (error: any) {
      setStatus(`Error: ${error.message || "Failed to deposit ETH"}`);
    } finally {
      setLoading(false);
    }
  };

  const handleCall = async () => {
    if (!walletClient?.account || !isConnected || isOwner === false) {
      setStatus("Error: Please connect your wallet and ensure you are the owner");
      return;
    }

    if (!inputText.trim()) {
      setStatus("Error: Please enter text to shout");
      return;
    }

    if (!aaContractAddress) {
      setStatus("Error: AA contract address not configured");
      return;
    }

    setLoading(true);
    setStatus("Building UserOperation...");

    try {
      const bundlerClient = createPimlicoBundlerClient();
      
      if (!publicClient) {
        throw new Error("Public client not available");
      }

      const targetCallData = encodeFunctionData({
        abi: SHOUT_ABI,
        functionName: FUNCTION_NAME,
        args: [inputText],
      });

      const callData = encodeExecuteCall(DESTINATION_CONTRACT, 0n, targetCallData);

      const nonce = await publicClient.readContract({
        address: ENTRY_POINT_ADDRESS,
        abi: [
          {
            name: "getNonce",
            type: "function",
            inputs: [
              { name: "sender", type: "address" },
              { name: "key", type: "uint192" },
            ],
            outputs: [{ name: "", type: "uint256" }],
            stateMutability: "view",
          },
        ],
        functionName: "getNonce",
        args: [aaContractAddress, 0n],
      }) as bigint;

      const gasPrice = await bundlerClient.getUserOperationGasPrice();
      const maxFeePerGas = gasPrice.standard.maxFeePerGas;
      const maxPriorityFeePerGas = gasPrice.standard.maxPriorityFeePerGas;

      const userOperation: UserOperation<"v0.7"> = {
        sender: aaContractAddress,
        nonce,
        callData,
        callGasLimit: 0n,
        verificationGasLimit: 0n,
        preVerificationGas: 0n,
        maxFeePerGas,
        maxPriorityFeePerGas,
        paymaster: undefined,
        paymasterData: "0x",
        paymasterVerificationGasLimit: undefined,
        paymasterPostOpGasLimit: undefined,
        signature: createEstimationSignature(),
      };

      setStatus("Estimating gas...");
      const gasEstimates = await bundlerClient.estimateUserOperationGas({
        userOperation,
      });

      userOperation.callGasLimit = gasEstimates.callGasLimit;
      userOperation.verificationGasLimit = gasEstimates.verificationGasLimit;
      userOperation.preVerificationGas = gasEstimates.preVerificationGas;

      setStatus("Requesting signature...\n(Check your wallet)");
      const finalUserOpHash = getUserOpHash(userOperation, sepolia.id);
      userOperation.signature = await walletClient.signMessage({
        account: walletClient.account,
        message: { raw: finalUserOpHash },
      });

      setStatus("Submitting UserOperation...");
      const submittedUserOpHash = await bundlerClient.sendUserOperation({
        userOperation,
      });

      setStatus(`UserOperation submitted!\nHash: ${submittedUserOpHash}\n\nWaiting for confirmation...`);

      const userOpReceipt = await bundlerClient.waitForUserOperationReceipt({
        hash: submittedUserOpHash,
        timeout: 300_000,
        pollingInterval: 5_000,
      });

      const transactionHash = userOpReceipt.receipt.transactionHash;
      const explorerUrl = `https://sepolia.etherscan.io/tx/${transactionHash}`;

      setStatus(
        `✓ Success! UserOperation executed.\n\nTransaction: ${transactionHash}\nUserOperation: ${submittedUserOpHash}\n\nView on Etherscan: ${explorerUrl}`
      );
      setInputText("");
    } catch (error: any) {
      setStatus(`Error: ${error.message || "Failed to send UserOperation"}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "20px", border: "1px solid #ccc", borderRadius: "8px" }}>
      <div style={{ marginBottom: "20px", display: "flex", justifyContent: "center" }}>
        <ConnectButton />
      </div>

      {!isConnected && (
        <p style={{ color: "#666", textAlign: "center", marginTop: "20px" }}>
          Connect your wallet to continue
        </p>
      )}

      {isConnected && (
        <>
          <div
            style={{
              marginBottom: "20px",
              padding: "15px",
              backgroundColor: "#f8f9fa",
              borderRadius: "4px",
            }}
          >
            <div style={{ marginBottom: "8px" }}>
              <strong>AA Contract:</strong>{" "}
              <code style={{ fontSize: "12px" }}>{aaContractAddress}</code>
            </div>
            <div style={{ marginBottom: "8px" }}>
              <strong>Connected Wallet:</strong>{" "}
              <code style={{ fontSize: "12px" }}>{connectedAddress}</code>
            </div>
            {isValidating && <div style={{ color: "#666" }}>Validating ownership...</div>}
            {isOwner === true && (
              <div style={{ color: "#28a745", fontWeight: "bold", marginTop: "8px" }}>
                ✓ Connected wallet is the owner
              </div>
            )}
            {isOwner === false && (
              <div style={{ color: "#dc3545", fontWeight: "bold", marginTop: "8px" }}>
                ✗ Connected wallet is not the owner
              </div>
            )}
            {isOwner === true && aaContractAddress && (
              <DepositSection
                accountAddress={aaContractAddress}
                balance={depositBalance}
                isLoading={checkingBalance}
                isDepositing={isDepositing || loading}
                hasSufficientBalance={hasSufficientBalance}
                error={depositError}
                onCheckBalance={checkBalance}
                onDeposit={handleDeposit}
              />
            )}
          </div>

          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
              Text to Shout:
            </label>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Enter your message..."
              disabled={loading || isOwner === false}
              style={{
                width: "100%",
                padding: "8px",
                borderRadius: "4px",
                border: "1px solid #ddd",
              }}
            />
          </div>

          <button
            onClick={handleCall}
            disabled={loading || !inputText.trim() || isOwner === false || isValidating}
            style={{
              width: "100%",
              padding: "10px 20px",
              backgroundColor: loading || isOwner === false ? "#ccc" : "#28a745",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: loading || isOwner === false ? "not-allowed" : "pointer",
              fontSize: "16px",
            }}
          >
            {loading
              ? "Processing..."
              : isOwner === false
              ? "Not the owner"
              : "Send via Account Abstraction"}
          </button>

          {status && <StatusDisplay status={status} />}
        </>
      )}
    </div>
  );
}
