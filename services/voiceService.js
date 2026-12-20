/*onst { execFile } = require("child_process");
const { promisify } = require("util");
const path = require("path");

const execFileAsync = promisify(execFile);

const PYTHON = path.resolve("kokoro312/Scripts/python.exe");
const TTS_SCRIPT = path.resolve("python/kokoro_generate.py");

async function generateAudio(inputFile, outputFile) {
  const inputPath = path.resolve(inputFile);
  const outputPath = path.resolve(outputFile);

  console.log("Generating audio:", inputFile);

  try {
    await execFileAsync(PYTHON, [TTS_SCRIPT, inputPath, outputPath]);

    console.log("Audio generated:", outputPath);

    return outputPath;
  } catch (error) {
    console.error("Kokoro error:", error.stderr || error.message);
    throw error;
  }
}

module.exports = { generateAudio };*/

const fs = require("fs");
const path = require("path");

const BASE_URL = process.env.TTS_API_URL || "https://api.tts.ai";
const API_KEY = process.env.TTS_API_KEY;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateAudio(inputFile, outputFile) {
  try {
    if (!API_KEY) {
      throw new Error("TTS_API_KEY is missing from .env");
    }

    const inputPath = path.resolve(inputFile);
    const outputPath = path.resolve(outputFile);

    if (!fs.existsSync(inputPath)) {
      throw new Error(`Script not found: ${inputPath}`);
    }

    const text = fs.readFileSync(inputPath, "utf8").trim();

    if (!text) {
      throw new Error("Input script is empty.");
    }

    console.log("Sending text to TTS.ai Kokoro API...");

    // 1. Submit TTS generation request
    const response = await fetch(`${BASE_URL}/v1/tts/`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "kokoro",
        text: text,
        voice: "am_michael",
        format: "wav",
        speed: 1.0,
        language: "en",
      }),
    });

    if (!response.ok) {
      throw new Error(
        `TTS API error ${response.status}: ${await response.text()}`,
      );
    }

    const job = await response.json();

    if (!job.uuid) {
      throw new Error("TTS API did not return a job UUID.");
    }

    console.log("TTS job submitted:", job.uuid);

    // 2. Poll for generated audio
    let result;
    const maxAttempts = 120;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      await sleep(1500);

      const statusResponse = await fetch(
        `${BASE_URL}/v1/speech/results/?uuid=${encodeURIComponent(job.uuid)}`,
        {
          headers: {
            Authorization: `Bearer ${API_KEY}`,
          },
        },
      );

      if (!statusResponse.ok) {
        throw new Error(
          `Status check failed: ${statusResponse.status} ${await statusResponse.text()}`,
        );
      }

      result = await statusResponse.json();

      console.log(`TTS status: ${result.status}`);

      if (result.status === "completed") {
        break;
      }

      if (result.status === "failed") {
        throw new Error(result.error || "Audio generation failed.");
      }

      if (attempt === maxAttempts) {
        throw new Error("TTS generation timed out.");
      }
    }

    if (!result?.result_url) {
      throw new Error("Audio result URL not received.");
    }

    // 3. Download generated audio
    const audioResponse = await fetch(result.result_url);

    if (!audioResponse.ok) {
      throw new Error("Failed to download generated audio.");
    }

    const audioBuffer = Buffer.from(await audioResponse.arrayBuffer());

    // 4. Save audio locally
    fs.mkdirSync(path.dirname(outputPath), {
      recursive: true,
    });

    fs.writeFileSync(outputPath, audioBuffer);

    console.log("Audio saved successfully:", outputPath);

    return outputPath;
  } catch (error) {
    console.error("TTS.ai error:", error.message);
    throw error;
  }
}

module.exports = { generateAudio };
