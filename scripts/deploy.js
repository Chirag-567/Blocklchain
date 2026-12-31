const fs = require('fs');
const path = require('path');
const { ethers } = require(path.join(__dirname, '../blockchain_frontend/blockchain/node_modules/ethers'));

async function main() {
  const privateKey = process.env.SEPOLIA_PRIVATE_KEY || process.argv[2];

  if (!privateKey) {
    console.error('❌ Error: No private key provided.');
    console.log('\nUsage:');
    console.log('  node scripts/deploy.js <YOUR_SEPOLIA_PRIVATE_KEY>');
    console.log('Or set the environment variable:');
    console.log('  export SEPOLIA_PRIVATE_KEY="0x..."');
    console.log('  node scripts/deploy.js');
    console.log('\nAlternatively, you can deploy using Remix IDE (https://remix.ethereum.org) without needing a private key file.');
    process.exit(1);
  }

  const rpcUrl = process.env.SEPOLIA_RPC_URL || 'https://ethereum-sepolia-rpc.publicnode.com';
  console.log(`Connecting to Sepolia network via ${rpcUrl}...`);

  const provider = new ethers.JsonRpcProvider(rpcUrl);
  const formattedKey = privateKey.startsWith('0x') ? privateKey : '0x' + privateKey;
  const wallet = new ethers.Wallet(formattedKey, provider);

  const address = await wallet.getAddress();
  const balanceWei = await provider.getBalance(address);
  const balanceEth = ethers.formatEther(balanceWei);

  console.log(`Account Address: ${address}`);
  console.log(`Sepolia ETH Balance: ${balanceEth} ETH`);

  if (balanceWei === 0n) {
    console.error(`\n❌ Error: Your account ${address} has 0 Sepolia ETH.`);
    console.error('You need at least ~0.005 Sepolia ETH to pay the gas fee to deploy the contract.');
    console.error('Get free testnet ETH from:');
    console.error('  - Google Cloud Faucet: https://cloud.google.com/application/web3/faucet/ethereum/sepolia');
    console.error('  - Alchemy Faucet: https://sepoliafaucet.com');
    console.error('  - PoW Faucet: https://sepolia-faucet.pk910.de/');
    process.exit(1);
  }

  // Load ABI & Bytecode
  const abiPath = path.join(__dirname, '../contracts_build/blockchain_frontend_blockchain_contracts_StudentPortfolio_sol_StudentPortfolio.abi');
  const binPath = path.join(__dirname, '../contracts_build/blockchain_frontend_blockchain_contracts_StudentPortfolio_sol_StudentPortfolio.bin');

  if (!fs.existsSync(abiPath) || !fs.existsSync(binPath)) {
    console.error('❌ Compiled contract artifacts not found. Please run solc compiler first.');
    process.exit(1);
  }

  const abi = JSON.parse(fs.readFileSync(abiPath, 'utf8'));
  const bytecode = '0x' + fs.readFileSync(binPath, 'utf8').trim();

  console.log('\nDeploying StudentPortfolio smart contract to Sepolia...');
  const factory = new ethers.ContractFactory(abi, bytecode, wallet);
  const contract = await factory.deploy();

  console.log(`Transaction broadcast: ${contract.deploymentTransaction().hash}`);
  console.log('Waiting for block confirmation on Sepolia...');

  await contract.waitForDeployment();
  const deployedAddress = await contract.getAddress();

  console.log('\n============================================================');
  console.log('🎉 CONTRACT DEPLOYED SUCCESSFULLY!');
  console.log(`Contract Address: ${deployedAddress}`);
  console.log(`Sepolia Etherscan: https://sepolia.etherscan.io/address/${deployedAddress}`);
  console.log('============================================================\n');

  // Automatically update blockchain_frontend/blockchain/.env
  const envPath = path.join(__dirname, '../blockchain_frontend/blockchain/.env');
  if (fs.existsSync(envPath)) {
    let envContent = fs.readFileSync(envPath, 'utf8');
    if (envContent.includes('VITE_CONTRACT_ADDRESS=')) {
      envContent = envContent.replace(
        /VITE_CONTRACT_ADDRESS=.*/,
        `VITE_CONTRACT_ADDRESS=${deployedAddress}`
      );
    } else {
      envContent += `\nVITE_CONTRACT_ADDRESS=${deployedAddress}\n`;
    }
    fs.writeFileSync(envPath, envContent, 'utf8');
    console.log(`✅ Automatically updated VITE_CONTRACT_ADDRESS in ${envPath}`);
  }

  console.log('\nNext steps:');
  console.log('1. Restart your frontend server (npm run dev:frontend)');
  console.log('2. Open http://localhost:5173 and connect MetaMask with Account 1');
  console.log('3. Issue records and send transactions on Sepolia!');
}

main().catch((err) => {
  console.error('Deployment failed:', err);
  process.exit(1);
});
