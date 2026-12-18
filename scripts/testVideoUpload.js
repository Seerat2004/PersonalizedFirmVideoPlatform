require("dotenv").config();

const path = require("path");
const fs = require("fs");

const { uploadVideo } = require("../services/json2VideoMediaService");

const videoFiles = [
  "office-building.mp4",
  "stock-market.mp4",
  "business-meeting.mp4",
  "financial-advisor.mp4",
  "office-team.mp4",
];

const uploadedFiles = new Set([
  "office-building.mp4",
  "stock-market.mp4",
  "business-meeting.mp4",
]);

async function uploadAllVideos() {
  const audioDir = path.join(__dirname, "..", "assets", "videos");

  for (const fileName of videoFiles) {
    if (uploadedFiles.has(fileName)) {
      console.log(`Skipping already uploaded: ${fileName}`);
      continue;
    }

    const filePath = path.join(audioDir, fileName);

    if (!fs.existsSync(filePath)) {
      console.log(`Missing file: ${fileName}`);
      continue;
    }

    try {
      const result = await uploadVideo(filePath, `project1_${fileName}`);

      console.log("Uploaded:", result);
    } catch (error) {
      console.error(`Failed: ${fileName}`, error.message);
    }
  }
}

uploadAllVideos();
