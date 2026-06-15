module.exports = {
  networks: {
    // Local Ganache (GUI or CLI)
    development: {
      host: "127.0.0.1",
      port: 7545,
      network_id: "*",
    },
    // Ganache CLI
    ganache: {
      host: "127.0.0.1",
      port: 8545,
      network_id: "*",
    },
    // Sepolia testnet (set INFURA_KEY and MNEMONIC in .env)
    sepolia: {
      provider: () => {
        const HDWalletProvider = require("@truffle/hdwallet-provider");
        return new HDWalletProvider(
          process.env.MNEMONIC,
          `https://sepolia.infura.io/v3/${process.env.INFURA_KEY}`
        );
      },
      network_id: 11155111,
      gas: 5500000,
      confirmations: 2,
      timeoutBlocks: 200,
      skipDryRun: true,
    },
  },
  compilers: {
    solc: {
      version: "0.8.19",
      settings: {
        optimizer: {
          enabled: true,
          runs: 200,
        },
      },
    },
  },
  plugins: ["truffle-plugin-verify"],
};
