interface StatusDisplayProps {
  status: string;
}

export function StatusDisplay({ status }: StatusDisplayProps) {
  const isSuccess = status.includes("✓");
  const isError = status.includes("Error");

  return (
    <div
      style={{
        marginTop: "20px",
        padding: "15px",
        backgroundColor: isSuccess ? "#d4edda" : isError ? "#f8d7da" : "#f8f9fa",
        borderRadius: "4px",
        whiteSpace: "pre-wrap",
        fontSize: "14px",
        color: isSuccess ? "#155724" : isError ? "#721c24" : "#333",
      }}
    >
      {status.split("\n").map((line, i) => {
        if (line.startsWith("View on Etherscan:")) {
          const url = line.split(": ")[1];
          return (
            <div key={i} style={{ marginTop: "8px" }}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#007bff", textDecoration: "underline" }}
              >
                View on Etherscan →
              </a>
            </div>
          );
        }
        return <div key={i}>{line}</div>;
      })}
    </div>
  );
}

