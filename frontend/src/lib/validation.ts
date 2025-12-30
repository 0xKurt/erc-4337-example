export function validateEnvVars(): string[] {
  const required = [
    "VITE_WALLETCONNECT_PROJECT_ID",
    "VITE_PIMLICO_API_KEY",
    "VITE_AA_CONTRACT_ADDRESS",
  ];

  const missing: string[] = [];

  for (const varName of required) {
    const value = import.meta.env[varName];
    if (!value || value.trim() === "") {
      missing.push(varName);
    }
  }

  return missing;
}

