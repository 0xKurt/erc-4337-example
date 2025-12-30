# ERC-4337 Account Abstraction Tutorial

A minimal, working example of ERC-4337 (Account Abstraction) implementation using Pimlico bundler.

## What is ERC-4337?

ERC-4337 enables account abstraction without protocol-level changes, allowing smart contracts to act as wallets with features like gasless transactions, social recovery, and custom signature schemes.

## Quick Start

### 1. Deploy Smart Contract

```bash
cd foundry
forge install
cp .env.example .env
# Edit .env with your values (PRIVATE_KEY, OWNER_ADDRESS, RPC_URL)
./deploy
# Copy the deployed account address for frontend .env
```

### 2. Setup Frontend

```bash
cd frontend
npm install
cp .env.example .env
# Edit .env with your values:
#   - VITE_WALLETCONNECT_PROJECT_ID (from https://cloud.walletconnect.com/)
#   - VITE_PIMLICO_API_KEY (from https://dashboard.pimlico.io/ or run: pnpm dlx @pimlico/cli@latest)
#   - VITE_ENTRY_POINT_ADDRESS (EntryPoint v0.7: 0x0000000071727De22E5E9d8BAf0edAc6f37da032)
#   - VITE_AA_CONTRACT_ADDRESS (from step 1)
npm run dev
```

## Project Structure

```
erc-4337-example/
├── foundry/          # Smart contract (Foundry)
├── frontend/         # React frontend (Vite)
└── README.md         # This file
```

## How It Works

```
User (EOA) → Frontend → Pimlico Bundler → EntryPoint v0.7 → AbstractAccount → Target Contract
```

1. User connects wallet via RainbowKit
2. Frontend creates UserOperation with proper signature
3. Pimlico bundler validates and submits to EntryPoint v0.7
4. EntryPoint executes on AbstractAccount
5. Account calls target contract

## Prerequisites

- [Foundry](https://book.getfoundry.sh/) installed
- Node.js 18+ and npm
- Pimlico account ([Sign up](https://dashboard.pimlico.io/))
- WalletConnect project ([Get Project ID](https://cloud.walletconnect.com/))
- Sepolia testnet ETH

## Important Notes

- **EntryPoint Version**: This project uses EntryPoint v0.7 (not v0.6.0)
- **No Dummy Signatures**: The contract uses strict ECDSA signature validation
- **Contract Deployment**: Must be redeployed if previously using EntryPoint v0.6.0
- **EntryPoint Deposit**: Account needs ETH deposited to EntryPoint for gas payments

## Documentation

- [Smart Contract README](foundry/README.md) - Contract details and deployment
- [Frontend README](frontend/README.md) - Frontend setup, Pimlico API key, and usage

## Resources

- [ERC-4337 Specification](https://eips.ethereum.org/EIPS/eip-4337)
- [OpenZeppelin Account Abstraction](https://docs.openzeppelin.com/contracts/5.x/account-abstraction)
- [Pimlico Documentation](https://docs.pimlico.io/)
- [Pimlico Dashboard](https://dashboard.pimlico.io/)

## License

MIT
