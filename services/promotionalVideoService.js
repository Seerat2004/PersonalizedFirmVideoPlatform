const fs = require("fs");
const path = require("path");

const { getFirmById } = require("./firmDataService");
const { generateFirmScript } = require("./scriptService");
const { generateAudio } = require("./voiceService");

const {
  createMovie,
  waitForMovie,
  downloadMovie,
} = require("./json2VideoRenderService");

const { saveGeneratedVideo } = require("./generatedVideoService");

const API_URL = "https://api.json2video.com/v2";

// Uploaded background videos
const MEDIA = {
  officeBuilding:
    "https://media.json2video.com/uxCtuYSDn8/files/promotional-videos/office-building.mp4",

  stockMarket:
    "https://media.json2video.com/uxCtuYSDn8/files/promotional-videos/stock-market.mp4",

  businessMeeting:
    "https://media.json2video.com/uxCtuYSDn8/files/promotional-videos/business-meeting.mp4",

  financialAdvisor:
    "https://media.json2video.com/uxCtuYSDn8/files/promotional-videos/project1_financial-advisor.mp4",

  officeTeam:
    "https://media.json2video.com/uxCtuYSDn8/files/promotional-videos/project1_office-team.mp4",
};

// Scene durations in seconds
const SCENE_DURATIONS = {
  schwabIntro: 10,
  firmIntro: 12,
  services: 4,
  contact: 4,
};

// Upload generated audio to JSON2Video
async function uploadAudioToJSON2Video(filePath, remoteName) {
  try {
    const apiKey = process.env.JSON2VIDEO_API_KEY;

    if (!apiKey) {
      throw new Error("JSON2VIDEO_API_KEY is missing.");
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`Audio file not found: ${filePath}`);
    }

    const audioBuffer = fs.readFileSync(filePath);

    // Request upload URL
    const uploadResponse = await fetch(`${API_URL}/media/file`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
      },
      body: JSON.stringify({
        name: remoteName,
        contentType: "audio/wav",
        size: audioBuffer.length,
        folder: "promotional-audio",
      }),
    });

    const uploadData = await uploadResponse.json();

    if (!uploadResponse.ok) {
      throw new Error(
        uploadData.message || "Failed to request audio upload URL.",
      );
    }

    const { uploadUrl, fileUrl } = uploadData;

    if (!uploadUrl || !fileUrl) {
      throw new Error("Invalid audio upload response from JSON2Video.");
    }

    // Upload audio file
    const putResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": "audio/wav",
      },
      body: audioBuffer,
    });

    if (!putResponse.ok) {
      throw new Error("Failed to upload audio file to JSON2Video.");
    }

    console.log("Audio uploaded successfully:", fileUrl);

    return fileUrl;
  } catch (error) {
    console.error("Audio upload error:", error.message);
    throw error;
  }
}

// Build JSON2Video movie data
function buildMovieData(firm, firmAudioUrl) {
  const firmName = firm.firmName || firm.business_name;

  if (!firmName) {
    throw new Error("Firm name is missing.");
  }

  if (!firmAudioUrl) {
    throw new Error("Firm audio URL is missing.");
  }

  const schwabAudioUrl = process.env.SCHWAB_AUDIO_URL;

  if (!schwabAudioUrl) {
    throw new Error("SCHWAB_AUDIO_URL is missing in .env.");
  }

  const servicesText =
    Array.isArray(firm.services) && firm.services.length > 0
      ? firm.services.join(" | ")
      : "Professional financial services";

  const statisticsText =
    Array.isArray(firm.statistics) && firm.statistics.length > 0
      ? firm.statistics
          .map((item) => {
            if (typeof item === "string") {
              return item;
            }

            return item.statistic_value
              ? `${item.statistic_name}: ${item.statistic_value}`
              : item.statistic_name || "";
          })
          .filter(Boolean)
          .join("\n")
      : "";

  const contactDetails = [
    firm.phone ? `Phone: ${firm.phone}` : "",
    firm.email ? `Email: ${firm.email}` : "",
    firm.website ? `Website: ${firm.website}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const detailsText = [statisticsText, contactDetails]
    .filter(Boolean)
    .join("\n\n");

  return {
    resolution: "full-hd",
    quality: "high",

    scenes: [
      // Scene 1: Charles Schwab introduction
      {
        duration: SCENE_DURATIONS.schwabIntro,

        elements: [
          {
            type: "video",
            src: MEDIA.officeBuilding,
            duration: -2,
            loop: -1,
            muted: true,
            resize: "cover",
            position: "center-center",
          },
          {
            type: "text",
            text: "CHARLES SCHWAB",
            duration: -2,
            style: "001",
            settings: {
              "font-size": "65px",
              "font-weight": "bold",
              color: "#FFFFFF",
              "text-align": "center",
            },
          },
          {
            type: "audio",
            src: schwabAudioUrl,
            duration: -2,
          },
        ],
      },

      // Scene 2: Firm introduction
      {
        duration: SCENE_DURATIONS.firmIntro,

        elements: [
          {
            type: "video",
            src: MEDIA.financialAdvisor,
            duration: -2,
            loop: -1,
            muted: true,
            resize: "cover",
            position: "center-center",
          },
          {
            type: "text",
            text: firmName,
            duration: -2,
            style: "001",
            settings: {
              "font-size": "55px",
              "font-weight": "bold",
              color: "#FFFFFF",
              "text-align": "center",
            },
          },
          {
            type: "audio",
            src: firmAudioUrl,
            duration: -2,
          },
        ],
      },

      // Scene 3: Firm services
      {
        duration: SCENE_DURATIONS.services,

        elements: [
          {
            type: "video",
            src: MEDIA.businessMeeting,
            duration: -2,
            loop: -1,
            muted: true,
            resize: "cover",
            position: "center-center",
          },
          {
            type: "text",
            text: servicesText,
            duration: -2,
            style: "001",
            settings: {
              "font-size": "42px",
              color: "#FFFFFF",
              "text-align": "center",
            },
          },
        ],
      },

      // Scene 4: Statistics and contact details
      {
        duration: SCENE_DURATIONS.contact,

        elements: [
          {
            type: "video",
            src: MEDIA.officeTeam,
            duration: -2,
            loop: -1,
            muted: true,
            resize: "cover",
            position: "center-center",
          },
          {
            type: "text",
            text: detailsText || firmName,
            duration: -2,
            style: "001",
            settings: {
              "font-size": "36px",
              color: "#FFFFFF",
              "text-align": "center",
            },
          },
        ],
      },
    ],
  };
}

// Main promotional video generation workflow
async function generatePromotionalVideo(firmId) {
  try {
    console.log("\n========================================");
    console.log("PROMOTIONAL VIDEO GENERATION STARTED");
    console.log("Firm ID:", firmId);
    console.log("========================================\n");

    // Step 1: Fetch firm details
    console.log("Step 1: Fetching firm details...");

    const firm = await getFirmById(firmId);

    if (!firm) {
      throw new Error(`Firm with ID ${firmId} not found.`);
    }

    console.log("Firm fetched:", firm.firmName);

    // Step 2: Generate firm promotional script
    console.log("\nStep 2: Generating promotional script...");

    const firmScript = await generateFirmScript({
      ...firm,
      firm_id: firm.firmId,
      business_name: firm.firmName,
    });

    console.log("Firm script generated successfully.");

    // Step 3: Generate firm audio
    console.log("\nStep 3: Generating firm audio...");

    const audioDirectory = path.join(__dirname, "..", "outputs", "audio");

    fs.mkdirSync(audioDirectory, { recursive: true });

    const firmAudioPath = path.join(audioDirectory, `firm_${firmId}.wav`);

    const firmScriptPath = path.join(
      __dirname,
      "..",
      "outputs",
      "scripts",
      `firm_${firmId}.txt`,
    );

    if (!fs.existsSync(firmScriptPath)) {
      throw new Error(
        `Generated firm script file not found: ${firmScriptPath}`,
      );
    }

    await generateAudio(firmScriptPath, firmAudioPath);

    console.log("Firm audio generated:", firmAudioPath);

    // Step 4: Upload firm audio to JSON2Video
    console.log("\nStep 4: Uploading firm audio...");

    const remoteAudioName = `firm_${firmId}_${Date.now()}.wav`;

    const firmAudioUrl = await uploadAudioToJSON2Video(
      firmAudioPath,
      remoteAudioName,
    );

    console.log("Firm audio URL:", firmAudioUrl);

    // Step 5: Build movie data
    console.log("\nStep 5: Building video scenes...");

    const movieData = buildMovieData(firm, firmAudioUrl);

    // Step 6: Create video rendering job
    console.log("\nStep 6: Creating video rendering job...");

    const projectId = await createMovie(movieData);

    console.log("Rendering project created:", projectId);

    // Step 7: Wait for rendering to complete
    console.log("\nStep 7: Waiting for video rendering...");

    const movie = await waitForMovie(projectId);

    if (!movie || !movie.url) {
      throw new Error("Video rendering completed without a valid video URL.");
    }

    console.log("Video rendering completed:", movie.url);

    // Step 8: Download generated video locally
    console.log("\nStep 8: Downloading generated video...");

    const videoFileName = `firm_${firmId}_promotional.mp4`;

    const videoPath = await downloadMovie(movie.url, videoFileName);

    if (!videoPath || !fs.existsSync(videoPath)) {
      throw new Error("Generated video could not be found after download.");
    }

    console.log("Video saved:", videoPath);

    // Step 9: Save generated video details in PostgreSQL
    console.log("\nStep 9: Saving generated video details...");

    const generatedVideo = await saveGeneratedVideo({
      firmId: firm.firmId,
      videoUrl: movie.url,
      videoPath,
    });

    console.log("Generated video details saved successfully:", generatedVideo);

    // Step 10: Return final result
    console.log("\n========================================");
    console.log("PROMOTIONAL VIDEO GENERATION COMPLETED");
    console.log("========================================\n");

    return {
      success: true,

      firm: {
        firmId: firm.firmId,
        firmName: firm.firmName,
      },

      script: firmScript,

      audio: {
        localPath: firmAudioPath,
        remoteUrl: firmAudioUrl,
      },

      video: {
        projectId,
        url: movie.url,
        localPath: videoPath,
        resolution: movie.resolution || {
          width: movie.width || 1920,
          height: movie.height || 1080,
        },
        duration:
          movie.duration ||
          SCENE_DURATIONS.schwabIntro +
            SCENE_DURATIONS.firmIntro +
            SCENE_DURATIONS.services +
            SCENE_DURATIONS.contact,
      },

      generatedVideo,
    };
  } catch (error) {
    console.error("\nPromotional video generation failed:", error.message);

    throw error;
  }
}

module.exports = {
  generatePromotionalVideo,
};
