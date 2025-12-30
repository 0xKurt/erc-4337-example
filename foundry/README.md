# ERC-4337 Abstract Account Smart Contract

Minimal ERC-4337 account implementation using OpenZeppelin's Account base contract.

## Setup

1. **Install dependencies**:
   ```bash
   forge install
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your values
   ```

## Contract

**AbstractAccount.sol** extends OpenZeppelin's `Account` contract:
- Owner-based ECDSA signature validation
- ERC-4337 compliant via `IAccount` interface
- Uses EntryPoint v0.7 (address: `0x0000000071727De22E5E9d8BAf0edAc6f37da032` on Sepolia)
- Minimal implementation for tutorial purposes
- **No dummy signatures**: Contract uses strict ECDSA signature validation

## Testing

```bash
forge test
```

## Deployment

Use the deploy script:

```bash
./deploy
```

This will:
- Read environment variables from `.env`
- Deploy to Sepolia using your RPC URL
- Verify on Etherscan (if API key provided)

## Environment Variables

See `.env.example` for required variables:
- `PRIVATE_KEY` - Deployer private key
- `OWNER_ADDRESS` - Account owner address
- `RPC_URL` - Sepolia RPC endpoint
- `ETHERSCAN_API_KEY` - For contract verification (optional)

## Resources

- [OpenZeppelin Account Abstraction Docs](https://docs.openzeppelin.com/contracts/5.x/account-abstraction)
- [Foundry Book](https://book.getfoundry.sh/)
