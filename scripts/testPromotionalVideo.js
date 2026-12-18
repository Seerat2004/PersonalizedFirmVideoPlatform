require("dotenv").config();

const {
  generatePromotionalVideo,
} = require("../services/promotionalVideoService");

async function test() {
  try {
    const result = await generatePromotionalVideo(1);

    console.log("\n========== FINAL RESULT ==========");
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error("Integration test failed:", error.message);
  }

  process.exit();
}

test();
