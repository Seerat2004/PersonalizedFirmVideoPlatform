const { execFile } = require("child_process");
const path = require("path");
const { promisify } = require("util");

const execFileAsync = promisify(execFile);

const PYTHON = path.resolve("kokoro312/Scripts/python.exe");
const TTS_SCRIPT = path.resolve("python/kokoro_generate.py");

async function generateAudio(inputFile, outputFile) {
  const inputPath = path.resolve(inputFile);
  const outputPath = path.resolve(outputFile);

  try {
    console.log(`Generating audio: ${inputFile}`);

    await execFileAsync(PYTHON, [TTS_SCRIPT, inputPath, outputPath]);

    console.log(`Audio generated: ${outputPath}`);
    return outputPath;
  } catch (error) {
    console.error("Audio generation failed:", error.stderr || error.message);
    throw error;
  }
}

async function generateBothAudios() {
  // Sequential execution is safer for your CPU-based laptop.
  const schwabAudio = await generateAudio(
    "assets/sIntro.txt",
    "outputs/audio/schwab_intro.wav",
  );

  const firmAudio = await generateAudio(
    "outputs/scripts/firm_1.txt",
    "outputs/audio/firm_1.wav",
  );

  return {
    schwabAudio,
    firmAudio,
  };
}

generateBothAudios()
  .then((result) => console.log("Final audio paths:", result))
  .catch(console.error);
