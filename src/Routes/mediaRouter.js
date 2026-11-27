const express = require("express");
const { createHash } = require("node:crypto");
const { authorizeUser } = require("../utils/helper");

const router = express.Router();
const folders = new Map([
  ["projects", "portfolio/projects-images"],
  ["profile", "portfolio/profile"],
]);
const formats = new Map([
  ["image/jpeg", { extension: "jpg", matches: data => data.subarray(0, 3).equals(Buffer.from([255, 216, 255])) }],
  ["image/png", { extension: "png", matches: data => data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) }],
  ["image/webp", { extension: "webp", matches: data => data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP" }],
]);

router.post("/:kind", authorizeUser, express.raw({ type: [...formats.keys()], limit: "4mb", inflate: false }), async (req, res) => {
  const folder = folders.get(req.params.kind);
  if (!folder) return res.status(404).json({ message: "Unknown image destination." });
  const mime = req.is([...formats.keys()]);
  const format = formats.get(mime);
  if (!format || !Buffer.isBuffer(req.body) || !format.matches(req.body)) {
    return res.status(415).json({ message: "Choose a valid JPEG, PNG, or WebP image." });
  }
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: apiKey, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !/^[\w-]+$/.test(cloud) || !apiKey || !secret) {
    return res.status(503).json({ message: "Cloudinary upload credentials are missing from the backend." });
  }

  const hash = createHash("sha256").update(req.body).digest("hex");
  const params = {
    overwrite: "false",
    public_id: folder + "/" + hash,
    timestamp: String(Math.floor(Date.now() / 1000)),
  };
  const toSign = Object.keys(params).sort().map(key => key + "=" + params[key]).join("&");
  const signature = createHash("sha256").update(toSign + secret).digest("hex");
  const form = new FormData();
  form.set("file", new Blob([req.body], { type: mime }), "image." + format.extension);
  for (const [key, value] of Object.entries({ ...params, api_key: apiKey, signature })) form.set(key, value);

  try {
    const response = await fetch("https://api.cloudinary.com/v1_1/" + cloud + "/image/upload", {
      method: "POST", body: form, signal: AbortSignal.timeout(20000),
    });
    const result = await response.json();
    if (!response.ok || !result.secure_url || result.public_id !== params.public_id) {
      return res.status(502).json({ message: "Cloudinary could not save the image. Check the file and upload configuration." });
    }
    res.status(201).json({ data: { url: result.secure_url, publicId: result.public_id } });
  } catch {
    res.status(502).json({ message: "Cloudinary is unavailable. Please try the upload again." });
  }
});

router.use((error, req, res, next) => {
  if (error.status === 413) return res.status(413).json({ message: "Images must be 4 MB or smaller." });
  if (error.status === 415) return res.status(415).json({ message: "Send an uncompressed JPEG, PNG, or WebP request." });
  next(error);
});

module.exports = router;
