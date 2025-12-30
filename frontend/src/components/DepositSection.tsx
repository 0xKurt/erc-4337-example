import { parseEther } from "viem";
import type { WalletClient } from "viem";

interface DepositSectionProps {
  accountAddress: `0x${string}`;
  balance: bigint | null;
  isLoading: boolean;
  isDepositing: boolean;
  hasSufficientBalance: boolean;
  error?: string | null;
  onCheckBalance: () => void;
  onDeposit: () => Promise<void>;
}

export function DepositSection({
  balance,
  isLoading,
  isDepositing,
  hasSufficientBalance,
  error,
  onCheckBalance,
  onDeposit,
}: DepositSectionProps) {
  const formatBalance = (bal: bigint | null) => {
    if (bal === null) return "Unknown";
    // Show more precision to see balance changes (8 decimal places)
    return `${(Number(bal) / 1e18).toFixed(8)} ETH`;
  };

  return (
    <div style={{ marginTop: "12px", padding: "10px", backgroundColor: "#e7f3ff", borderRadius: "4px" }}>
      <div style={{ marginBottom: "5px" }}>
        <strong>EntryPoint Deposit:</strong>{" "}
        {isLoading ? (
          <span style={{ color: "#666" }}>Checking...</span>
        ) : error ? (
          <span style={{ color: "#dc3545" }}>Error: {error}</span>
        ) : (
          <span style={{ color: hasSufficientBalance ? "#28a745" : "#dc3545" }}>
            {formatBalance(balance)}
          </span>
        )}
      </div>
      {balance !== null && !hasSufficientBalance && (
        <div style={{ fontSize: "12px", color: "#856404", marginTop: "5px" }}>
          ⚠ Low balance! Deposit more ETH to send UserOperations.
        </div>
      )}
      <div style={{ display: "flex", gap: "8px", marginTop: "8px" }}>
        <button
          onClick={onCheckBalance}
          disabled={isLoading}
          style={{
            padding: "5px 10px",
            fontSize: "12px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "3px",
            cursor: isLoading ? "not-allowed" : "pointer",
          }}
        >
          {isLoading ? "Checking..." : "Refresh"}
        </button>
        <button
          onClick={onDeposit}
          disabled={isDepositing || isLoading}
          style={{
            padding: "5px 10px",
            fontSize: "12px",
            backgroundColor: isDepositing ? "#ccc" : "#007bff",
            color: "white",
            border: "none",
            borderRadius: "3px",
            cursor: isDepositing ? "not-allowed" : "pointer",
          }}
        >
          {isDepositing ? "Depositing..." : "Deposit 0.05 ETH"}
        </button>
      </div>
    </div>
  );
}

