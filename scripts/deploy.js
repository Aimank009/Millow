// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// You can also run a script with `npx hardhat run <script>`. If you do that, Hardhat
// will compile your contracts, add the Hardhat Runtime Environment's members to the
// global scope, and execute the script.
const hre = require("hardhat");
const { ethers } = hre;

const tokens = (n) => {
    return ethers.utils.parseUnits(n.toString(), 'ether')
}

async function main() {
//Setup accounts
  [buyer, seller, inspector, lender] = await ethers.getSigners();

   //Deploy Real Estate Contract
    const RealEstate = await ethers.getContractFactory('RealEstate');
    const realEstate = await RealEstate.deploy();
    await realEstate.deployed(); 

    console.log("Deployed RealEstate contract at:", realEstate.address);
    console.log("Minting 3 properties....");
    for (let i = 1; i <=3; i++) {
        
        let transaction = await realEstate.connect(seller).mint(`https://ipfs.io/ipfs/QmQUozrHLAusXDxrvsESJ3PYB3rUeUuBAvVWw6nop2uu7c/${i}.json`);
        await transaction.wait();
       
        
    }

    //Escrow Contract Deployment
    const Escrow= await ethers.getContractFactory('Escrow');
    const escrow = await Escrow.deploy(
        realEstate.address,
        seller.address,
        inspector.address,
        lender.address
    );
    await escrow.deployed();

    //Approve properties
    for (let i = 1; i <=3; i++) {
        
        let transaction= await realEstate.connect(seller).approve(escrow.address, i);
        await transaction.wait();
    }

    //List Property 
    await escrow.connect(seller).list(1,tokens(20) , buyer.address, tokens(10));
    await escrow.connect(seller).list(2,tokens(15) , buyer.address, tokens(5));
    await escrow.connect(seller).list(3,tokens(10) , buyer.address, tokens(5));

    console.log('Finished');
    }
    

// We recommend this pattern to be able to use async/await everywhere
// and properly handle errors.
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
