/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WALLETCONNECT_PROJECT_ID: string
  readonly VITE_PIMLICO_API_KEY: string
  readonly VITE_ENTRY_POINT_ADDRESS: string
  readonly VITE_AA_CONTRACT_ADDRESS: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

