const path = require("path");
const fs = require("fs");
const os = require("os");
const crypto = require("crypto");
const { spawn } = require("child_process");

const predictorPath = path.join(__dirname, "../ml/predict.py");

async function predictDisease(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Choose a tomato leaf image to analyze." });
  }

  const python = process.env.PYTHON_EXECUTABLE || "python";
  const imagePath = path.join(os.tmpdir(), `smartagri-${crypto.randomUUID()}`);
  try {
    await fs.promises.writeFile(imagePath, req.file.buffer);
  } catch (error) {
    console.error("Could not prepare disease image:", error.message);
    return res.status(500).json({ message: "Could not prepare this image for analysis." });
  }

  const predictor = spawn(python, [predictorPath, imagePath], { windowsHide: true });
  let output = "";
  let errorOutput = "";
  let responseSent = false;

  predictor.stdout.setEncoding("utf8");
  predictor.stderr.setEncoding("utf8");
  predictor.stdout.on("data", (chunk) => { output += chunk; });
  predictor.stderr.on("data", (chunk) => { errorOutput += chunk; });
  predictor.on("error", async (error) => {
    responseSent = true;
    await fs.promises.unlink(imagePath).catch(() => {});
    console.error("Could not start disease predictor:", error.message);
    if (!res.headersSent) {
      res.status(503).json({ message: "The disease prediction service is unavailable." });
    }
  });
  predictor.on("close", async (code) => {
    await fs.promises.unlink(imagePath).catch(() => {});
    if (responseSent || res.headersSent) return;
    if (code !== 0) {
      console.error("Disease prediction failed:", errorOutput);
      return res.status(503).json({ message: "Could not analyze this image. Check that the ML requirements are installed." });
    }

    try {
      return res.json(JSON.parse(output));
    } catch {
      console.error("Disease predictor returned invalid output:", output);
      return res.status(500).json({ message: "The prediction service returned an invalid result." });
    }
  });

}

module.exports = { predictDisease };