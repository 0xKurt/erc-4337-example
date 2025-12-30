// Contract addresses
export const DESTINATION_CONTRACT = "0x7bef193Df28Cd0B164A7227a7904Cdac09f9A1ef" as const;
// EntryPoint v0.7 address (used by Pimlico)
export const ENTRY_POINT_ADDRESS = "0x0000000071727De22E5E9d8BAf0edAc6f37da032" as const;

// Function names
export const FUNCTION_NAME = "shout" as const;

// ABIs
export const SHOUT_ABI = [
  {
    inputs: [{ internalType: "string", name: "text", type: "string" }],
    name: "shout",
    outputs: [],
    stateMutability: "nonpayable",
    type: "function",
  },
] as const;
