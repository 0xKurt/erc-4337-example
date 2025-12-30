import { WagmiProvider, createConfig, http } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RainbowKitProvider, getDefaultWallets } from "@rainbow-me/rainbowkit";
import { sepolia } from "wagmi/chains";
import { ContractCall } from "./components/ContractCall";
import "@rainbow-me/rainbowkit/styles.css";

const walletConnectProjectId = import.meta.env.VITE_WALLETCONNECT_PROJECT_ID;

if (!walletConnectProjectId) {
  console.warn("VITE_WALLETCONNECT_PROJECT_ID is not set. WalletConnect will not work.");
}

const { connectors } = getDefaultWallets({
  appName: "ERC-4337 Tutorial",
  projectId: walletConnectProjectId || "YOUR_WALLETCONNECT_PROJECT_ID",
});

// Configure wagmi
const wagmiConfig = createConfig({
  chains: [sepolia],
  connectors,
  transports: {
    [sepolia.id]: http(),
  },
});

const queryClient = new QueryClient();

function App() {
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider initialChain={sepolia}>
          <div
            style={{
              maxWidth: "800px",
              margin: "0 auto",
              padding: "20px",
              fontFamily: "system-ui, -apple-system, sans-serif",
            }}
          >
            <h1 style={{ textAlign: "center", marginBottom: "30px" }}>
              ERC-4337 Tutorial
            </h1>
            <ContractCall />
          </div>
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}

export default App;
