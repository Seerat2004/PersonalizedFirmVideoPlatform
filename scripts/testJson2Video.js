require("dotenv").config();

async function testJson2Video() {
  try {
    const apiKey = process.env.JSON2VIDEO_API_KEY;

    if (!apiKey) {
      throw new Error("JSON2Video API key not found in .env");
    }

    console.log("Connecting to JSON2Video...");

    const response = await fetch("https://api.json2video.com/v2/media", {
      method: "GET",
      headers: {
        "x-api-key": apiKey,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(JSON.stringify(data));
    }

    console.log("\nConnection successful!");
    console.log("Storage information:");
    console.log(data);
  } catch (error) {
    console.error("\nConnection failed:", error.message);
  }
}

testJson2Video();
