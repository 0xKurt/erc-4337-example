interface EnvErrorProps {
  missingVars: string[];
}

export function EnvError({ missingVars }: EnvErrorProps) {
  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "50px auto",
        padding: "30px",
        border: "2px solid #dc3545",
        borderRadius: "8px",
        backgroundColor: "#f8d7da",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <h2 style={{ color: "#721c24", marginTop: 0 }}>Missing Environment Variables</h2>
      <p style={{ color: "#721c24", marginBottom: "20px" }}>
        The following required environment variables are not set:
      </p>
      <ul style={{ color: "#721c24", marginBottom: "20px" }}>
        {missingVars.map((varName) => (
          <li key={varName} style={{ marginBottom: "8px" }}>
            <code style={{ backgroundColor: "#fff", padding: "2px 6px", borderRadius: "3px" }}>
              {varName}
            </code>
          </li>
        ))}
      </ul>
      <p style={{ color: "#721c24" }}>
        Please create a <code>.env</code> file in the <code>frontend</code> directory and add these
        variables. See <code>.env.example</code> for reference.
      </p>
    </div>
  );
}

