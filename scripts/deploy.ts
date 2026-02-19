import { ethers } from "hardhat";

async function main() {
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with:", deployer.address);

  const PropertyToken = await ethers.getContractFactory("PropertyToken");
  const lusailToken = await PropertyToken.deploy(
    "Lusail Marina Token",
    "LMT",
    "lusail-marina-tower",
    ethers.parseUnits("10000", 18),
    ethers.parseEther("0.01"),
    deployer.address
  );
  await lusailToken.waitForDeployment();
  console.log("PropertyToken (Lusail):", await lusailToken.getAddress());

  const Marketplace = await ethers.getContractFactory("Marketplace");
  const marketplace = await Marketplace.deploy(100);
  await marketplace.waitForDeployment();
  console.log("Marketplace:", await marketplace.getAddress());

  const YieldDistributor = await ethers.getContractFactory("YieldDistributor");
  const yieldDist = await YieldDistributor.deploy();
  await yieldDist.waitForDeployment();
  console.log("YieldDistributor:", await yieldDist.getAddress());

  const LendingPool = await ethers.getContractFactory("LendingPool");
  const lendingPool = await LendingPool.deploy();
  await lendingPool.waitForDeployment();
  console.log("LendingPool:", await lendingPool.getAddress());

  console.log("\nDeployment complete. Update .env with these addresses.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
