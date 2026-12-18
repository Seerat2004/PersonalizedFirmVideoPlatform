const fs = require("fs");
const path = require("path");

const API_URL = "https://api.json2video.com/v2";

async function uploadMedia(filePath, remoteName, contentType, folder) {
  try {
    const apiKey = process.env.JSON2VIDEO_API_KEY;

    if (!apiKey) {
      throw new Error("JSON2Video API key missing.");
    }

    if (!fs.existsSync(filePath)) {
      throw new Error(`File not found: ${filePath}`);
    }

    const fileBuffer = fs.readFileSync(filePath);
    const fileName = path.basename(remoteName);

    console.log(`Requesting upload URL for ${fileName}...`);

    // Step 1: Request upload URL
    const uploadResponse = await fetch(`${API_URL}/media/file`, {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: fileName,
        contentType,
        size: fileBuffer.length,
        folder,
      }),
    });

    const uploadData = await uploadResponse.json();

    if (!uploadResponse.ok || !uploadData.success) {
      throw new Error(JSON.stringify(uploadData));
    }

    // Step 2: Upload actual file
    console.log(`Uploading ${fileName}...`);

    const fileUploadResponse = await fetch(uploadData.uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": contentType,
      },
      body: fileBuffer,
    });

    if (!fileUploadResponse.ok) {
      throw new Error(`File upload failed: ${fileUploadResponse.status}`);
    }

    console.log(`${fileName} uploaded successfully!`);

    return {
      fileName,
      fileUrl: uploadData.fileUrl,
    };
  } catch (error) {
    console.error("Media upload error:", error.message);
    throw error;
  }
}

function uploadAudio(filePath, remoteName) {
  const contentType =
    path.extname(filePath).toLowerCase() === ".wav"
      ? "audio/wav"
      : "audio/mpeg";

  return uploadMedia(filePath, remoteName, contentType, "promotional-audio");
}

function uploadVideo(filePath, remoteName) {
  return uploadMedia(filePath, remoteName, "video/mp4", "promotional-videos");
}

module.exports = {
  uploadAudio,
  uploadVideo,
};
