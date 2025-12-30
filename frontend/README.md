# ERC-4337 Frontend

React frontend for interacting with ERC-4337 accounts using Pimlico's bundler infrastructure.

## Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your values (see Environment Variables section below)
   ```

3. **Deploy your AbstractAccount** (if not already deployed):
   ```bash
   cd ../foundry
   ./deploy
   # Copy the deployed account address to frontend/.env as VITE_AA_CONTRACT_ADDRESS
   ```

## Running

```bash
npm run dev
```

## Usage

1. Connect wallet (must be on Sepolia and must be the owner of the AA contract)
2. Wait for owner validation (automatic)
3. Deposit ETH to EntryPoint (if needed) - click "Deposit 0.05 ETH" button
4. Enter text and click "Send via Account Abstraction"
5. Approve signature requests in your wallet
6. View transaction on Etherscan when complete

## Environment Variables

All variables are **required**. See `.env.example`:

### Getting a Pimlico API Key

You have two options to get your Pimlico API key:

**Option 1: Using CLI (Recommended)**
```bash
pnpm dlx @pimlico/cli@latest
```
This will guide you through the setup process, create your API key, and add it to your `.env` file automatically.

**Option 2: Using Dashboard**
1. Visit [Pimlico Dashboard](https://dashboard.pimlico.io/)
2. Sign up or log in to your account
3. Navigate to "API Keys" in the sidebar
4. Click "Create API key"
5. Copy the generated API key and add it to your `.env` file as `VITE_PIMLICO_API_KEY=your_key_here`

### Required Variables

- `VITE_WALLETCONNECT_PROJECT_ID` - WalletConnect Project ID
  - Get from [WalletConnect Cloud](https://cloud.walletconnect.com/)
- `VITE_PIMLICO_API_KEY` - Pimlico API key (see above)
  - Get from [Pimlico Dashboard](https://dashboard.pimlico.io/)
- `VITE_ENTRY_POINT_ADDRESS` - EntryPoint v0.7 on Sepolia
  - Default: `0x0000000071727De22E5E9d8BAf0edAc6f37da032` (EntryPoint v0.7)
  - **Note**: This project uses EntryPoint v0.7 (not v0.6.0)
- `VITE_AA_CONTRACT_ADDRESS` - Your deployed AbstractAccount address
  - Deploy using `foundry/deploy` script, then copy the address here
  - **Important**: Contract must be deployed with EntryPoint v0.7 support

**Note:** All Vite env variables must be prefixed with `VITE_`

## EntryPoint Configuration

This project uses **EntryPoint v0.7** (address: `0x0000000071727De22E5E9d8BAf0edAc6f37da032` on Sepolia).

- The smart contract (`AbstractAccount.sol`) is configured to use EntryPoint v0.7
- If you previously deployed with EntryPoint v0.6.0, you **must redeploy** the contract
- The contract uses proper signature validation (no dummy signatures)

## Topping Up Balances

### EntryPoint Deposit (Required)

Your smart account needs ETH deposited to the EntryPoint contract to pay for gas:

1. Connect your wallet (must be the owner of the AA contract)
2. Click "Deposit 0.05 ETH" button in the UI
3. Approve the transaction in your wallet
4. Wait for confirmation

**Minimum recommended deposit**: 0.01 ETH (the UI will warn you if balance is low)

The deposit is stored in the EntryPoint contract and will be used to pay for UserOperation gas fees.

### Pimlico Paymaster Balance (Optional)

If you want to use Pimlico's paymaster for gasless transactions:

1. Visit [Pimlico Dashboard](https://dashboard.pimlico.io/)
2. Navigate to "Paymaster" section
3. Top up your paymaster balance
4. Configure sponsorship policies as needed

**Note**: This tutorial uses direct EntryPoint deposits, not paymaster sponsorship.

## Features

- **Automatic owner validation**: Checks if connected wallet owns the AA contract
- **EntryPoint deposit management**: Check balance and deposit ETH directly from UI
- **Execution visualization**: Shows UserOperation hash, transaction hash, and Etherscan link
- **Error handling**: Clear error messages for missing env vars, wrong owner, etc.
- **No dummy signatures**: Contract uses proper ECDSA signature validation

## Troubleshooting

- **Missing environment variables**: App will show error with list of missing vars
- **"Not the owner"**: Connect the wallet that owns the AA contract (the one used in deployment)
- **"UserOperation failed"**: 
  - Ensure account has sufficient EntryPoint deposit (check balance in UI)
  - Ensure contract is deployed with EntryPoint v0.7 support
  - Check that signature is valid (contract rejects dummy signatures)
- **Wallet not connecting**: Check `VITE_WALLETCONNECT_PROJECT_ID` in `.env` file
- **"Pimlico API key invalid"**: Verify your API key in [Pimlico Dashboard](https://dashboard.pimlico.io/)
- **Gas estimation fails**: Ensure you have a valid signature (contract requires real signatures, not dummy ones)

## Contract Deployment Notes

- The contract must be deployed with EntryPoint v0.7 support
- If you previously deployed with v0.6.0, redeploy with the updated contract
- The contract uses strict signature validation - no dummy signatures are accepted
- After deployment, update `VITE_AA_CONTRACT_ADDRESS` in your `.env` file

## Resources

- [Pimlico Documentation](https://docs.pimlico.io/)
- [Pimlico Dashboard](https://dashboard.pimlico.io/)
- [Pimlico Getting Started Guide](https://docs.pimlico.io/guides/getting-started)
- [Permissionless.js SDK](https://docs.pimlico.io/permissionless/v0_1)
- [RainbowKit](https://www.rainbowkit.com/)
- [ERC-4337 Specification](https://eips.ethereum.org/EIPS/eip-4337)
