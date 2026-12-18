require("dotenv").config();

const { getFirmById } = require("../services/firmDataService");

async function testFirmData() {
  try {
    const firmId = 1;

    console.log("Fetching firm information...\n");

    const firm = await getFirmById(firmId);

    console.log("========== FIRM INFORMATION ==========");
    console.log(JSON.stringify(firm, null, 2));
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testFirmData();
