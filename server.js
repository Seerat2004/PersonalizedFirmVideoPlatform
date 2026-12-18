/* const nimClient = require("./config/nimConfig");

async function testNIM() {
  try {
    console.log("Connecting to NVIDIA NIM...");

    const response = await nimClient.chat.completions.create({
      model: "nvidia/nemotron-3.5-lightning-30b-a3b",

      messages: [
        {
          role: "user",
          content:
            "Write a short professional introduction for a financial services company. Give only the introduction.",
        },
      ],

      temperature: 0.6,
      max_tokens: 1024,
      reasoning_budget: 0,
      stream: false,
    });

    const choice = response.choices[0];

    console.log("\nFinish reason:", choice.finish_reason);
    console.log("Token usage:", response.usage);
    console.log("\nGenerated response:\n");
    console.log(choice.message.content);

    if (!choice.message.content) {
      console.log("\nNo final text was returned.");
      console.log("Message fields:", Object.keys(choice.message));
    }
  } catch (error) {
    console.error("NVIDIA NIM Error:", error.message);
  }
}

testNIM();*/

/*const { testConnection } = require("./config/db");

testConnection();*/

/*      //retriving data from table
const { pool } = require("./config/db");
const { getFirmById } = require("./services/firmService");

async function testFirm() {
  try {
    // Test database connection
    const connection = await pool.getConnection();
    console.log("MySQL connected successfully!");
    connection.release();

    // Fetch firm with ID 1
    const firm = await getFirmById(1);

    if (firm) {
      console.log("Firm details:");
      console.log(firm);
    } else {
      console.log("No firm found with ID 1");
    }
  } catch (error) {
    console.error("Test failed:", error.message);
  } finally {
    await pool.end();
  }
}

testFirm();*/

/*const { generateFirmScript } = require("./services/scriptService");
const { getFirmById } = require("./services/firmService");
const { getSchwabIntroduction } = require("./services/sService");

async function testScriptGeneration() {
  try {
    // Step 1: Fetch firm from MySQL
    const firmId = 1;

    console.log("\nFetching firm from MySQL...");

    const firm = await getFirmById(firmId);

    if (!firm) {
      throw new Error(`Firm with ID ${firmId} not found.`);
    }

    console.log("Firm fetched:", firm.firmname);

    // Step 2: Generate personalized script
    const script = await generateFirmScript(firm);

    const schwabScript = getSchwabIntroduction();

    console.log("\n========== SCHWAB INTRODUCTION ==========\n");
    console.log(schwabScript);

    // Step 3: Display generated script
    console.log("\n========== GENERATED FIRM SCRIPT ==========\n");
    console.log(script);
    console.log("\n======================================");
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testScriptGeneration();*/

const express = require("express");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const generateRoutes = require("./routes/generateRoutes");
app.use("/api/generate", generateRoutes);

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Module 2 server running on port ${PORT}`);
});
