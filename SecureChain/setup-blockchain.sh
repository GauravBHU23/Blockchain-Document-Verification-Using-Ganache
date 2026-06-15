#!/bin/bash
# Setup and deploy smart contracts on local Ganache
set -e

echo "======================================"
echo " SecureChain - Blockchain Setup"
echo "======================================"

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js not found."
    exit 1
fi

cd blockchain

echo "Step 1: Install Truffle globally..."
npm install -g truffle ganache

echo "Step 2: Install contract dependencies..."
npm install

echo "Step 3: Compile contracts..."
truffle compile

echo ""
echo "Step 4: Start Ganache (in background)..."
ganache --port 7545 --deterministic --accounts 10 &
GANACHE_PID=$!
echo "Ganache PID: $GANACHE_PID"
sleep 3

echo "Step 5: Deploy contracts..."
truffle migrate --network development

echo ""
echo "Step 6: Run contract tests..."
truffle test --network development

echo ""
echo "======================================"
echo " IMPORTANT:"
echo " Copy the deployed contract address"
echo " into: src/SecureChain.API/appsettings.json"
echo " → Blockchain:ContractAddress"
echo "======================================"

wait $GANACHE_PID
