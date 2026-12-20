const fs = require("fs");
const path = require("path");

const { generateFirmScript } = require("./scriptService");
const { getSchwabIntroduction } = require("./sService");
const { generateAudio } = require("./voiceService");

async function generatePromotionalAssets(firm) {
  console.log("\nStarting promotional asset generation...");
  console.log("Firm:", firm.business_name);

  const firmId = firm.firm_id;

  // Output directories
  const scriptsDirectory = path.join(__dirname, "../outputs/scripts");
  const audioDirectory = path.join(__dirname, "../outputs/audio");

  fs.mkdirSync(scriptsDirectory, { recursive: true });
  fs.mkdirSync(audioDirectory, { recursive: true });

  // 1. Generate firm-specific script
  const firmScript = await generateFirmScript(firm);

  const firmScriptPath = path.join(scriptsDirectory, `firm_${firmId}.txt`);

  // 2. Get predefined Schwab introduction
  const schwabScript = getSchwabIntroduction();

  const schwabScriptPath = path.join(__dirname, "../assets/sIntro.txt");

  // 3. Generate firm-specific audio
  const firmAudioPath = path.join(audioDirectory, `firm_${firmId}.wav`);

  await generateAudio(firmScriptPath, firmAudioPath);

  // 4. Generate Schwab audio only if it doesn't exist
  const schwabAudioPath = path.join(audioDirectory, "schwab_intro.wav");

  if (!fs.existsSync(schwabAudioPath)) {
    console.log("Generating Charles Schwab introduction audio...");

    await generateAudio(schwabScriptPath, schwabAudioPath);
  } else {
    console.log("Using existing Schwab introduction audio.");
  }

  // 5. Return assets separately for Module 3
  return {
    firmId,
    firmName: firm.business_name,

    schwab: {
      script: schwabScript,
      scriptPath: schwabScriptPath,
      audioPath: schwabAudioPath,
    },

    firm: {
      script: firmScript,
      scriptPath: firmScriptPath,
      audioPath: firmAudioPath,
    },
  };
}

module.exports = { generatePromotionalAssets };
