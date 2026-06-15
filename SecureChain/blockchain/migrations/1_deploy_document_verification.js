const DocumentVerification = artifacts.require("DocumentVerification");

module.exports = async function (deployer, network, accounts) {
  console.log(`Deploying DocumentVerification on network: ${network}`);
  console.log(`Deployer address: ${accounts[0]}`);

  await deployer.deploy(DocumentVerification);
  const instance = await DocumentVerification.deployed();

  console.log(`DocumentVerification deployed at: ${instance.address}`);
  console.log(`\nCopy this address to appsettings.json → Blockchain:ContractAddress`);
};
