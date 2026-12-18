require("dotenv").config();

const path = require("path");
const { uploadAudio } = require("../services/json2VideoMediaService");

async function test() {
  const audioDir = path.join(__dirname, "..", "outputs", "audio");

  const schwab = await uploadAudio(
    path.join(audioDir, "schwab_intro.wav"),
    "schwab_intro.wav",
  );

  console.log("\nSchwab upload:", schwab);

  const firm = await uploadAudio(
    path.join(audioDir, "firm_1.wav"),
    "firm_1.wav",
  );

  console.log("\nFirm upload:", firm);
}

test().catch((error) => {
  console.error("Test failed:", error.message);
});
