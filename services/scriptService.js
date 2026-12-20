const nimClient = require("../config/nimConfig");
const { buildFirmPrompt } = require("../prompts/firmPrompt");

const fs = require("fs");
const path = require("path");

async function generateFirmScript(firm) {
  try {
    console.log("Generating promotional script...");
    console.log("Firm:", firm.business_name);

    const prompt = buildFirmPrompt(firm);

    const response = await nimClient.chat.completions.create({
      model: process.env.NVIDIA_MODEL,
      messages: [
        {
          role: "system",
          content:
            "You are a professional financial services marketing scriptwriter. Follow all instructions and compliance requirements.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.6,
      max_tokens: 1024,
      reasoning_budget: 0,
      stream: false,
    });

    const script = response.choices[0].message.content?.trim();

    if (!script) {
      throw new Error("NVIDIA returned an empty script.");
    }

    // Check the script word count
    const wordCount = script.split(/\s+/).filter(Boolean).length;

    console.log(`Generated script word count: ${wordCount}`);

    if (wordCount > 42) {
      throw new Error(
        `Generated script exceeds the 42-word limit. Actual words: ${wordCount}`,
      );
    }

    // Create output directory
    const outputDirectory = path.join(__dirname, "../outputs/scripts");

    fs.mkdirSync(outputDirectory, { recursive: true });

    // Save generated script
    const filePath = path.join(outputDirectory, `firm_${firm.firm_id}.txt`);

    fs.writeFileSync(filePath, script, "utf8");

    console.log("Script generated successfully!");
    console.log("Saved at:", filePath);

    return script;
  } catch (error) {
    console.error("Script generation failed:", error.message);
    throw error;
  }
}

module.exports = { generateFirmScript };
