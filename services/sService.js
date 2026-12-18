const fs = require("fs");
const path = require("path");

function getSchwabIntroduction() {
  const filePath = path.join(__dirname, "../assets/sIntro.txt");

  if (!fs.existsSync(filePath)) {
    throw new Error("Schwab introduction file not found.");
  }

  const script = fs.readFileSync(filePath, "utf8").trim();

  if (!script) {
    throw new Error("Schwab introduction script is empty.");
  }

  return script;
}

module.exports = { getSchwabIntroduction };
