const fs = require("fs");
const path = require("path");

const API_URL = "https://api.json2video.com/v2";

async function createMovie(movieData) {
  const apiKey = process.env.JSON2VIDEO_API_KEY;

  if (!apiKey) {
    throw new Error("JSON2Video API key missing.");
  }

  console.log("Submitting video rendering request...");

  const response = await fetch(`${API_URL}/movies`, {
    method: "POST",
    headers: {
      "x-api-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(movieData),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(JSON.stringify(data));
  }

  console.log("Rendering job created:", data.project);

  return data.project;
}

async function waitForMovie(projectId) {
  const apiKey = process.env.JSON2VIDEO_API_KEY;

  for (let attempt = 1; attempt <= 60; attempt++) {
    console.log(`Checking render status (${attempt}/60)...`);

    const response = await fetch(`${API_URL}/movies?project=${projectId}`, {
      headers: {
        "x-api-key": apiKey,
      },
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(JSON.stringify(data));
    }

    const movie = data.movie;

    if (movie.status === "done") {
      console.log("Video rendering completed!");
      return movie;
    }

    if (movie.status === "error" || movie.status === "timeout") {
      throw new Error(`Rendering failed: ${movie.message}`);
    }

    await new Promise((resolve) => setTimeout(resolve, 5000));
  }

  throw new Error("Rendering is taking too long. Check again later.");
}

async function downloadMovie(movieUrl, outputName) {
  const outputDir = path.join(__dirname, "..", "outputs", "videos");

  fs.mkdirSync(outputDir, { recursive: true });

  const response = await fetch(movieUrl);

  if (!response.ok) {
    throw new Error("Unable to download rendered video.");
  }

  const buffer = Buffer.from(await response.arrayBuffer());

  const outputPath = path.join(outputDir, outputName);

  fs.writeFileSync(outputPath, buffer);

  console.log("Video saved:", outputPath);

  return outputPath;
}

module.exports = {
  createMovie,
  waitForMovie,
  downloadMovie,
};
