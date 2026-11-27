const express = require("express");
const Content = require("../db/models/contentModel");
const requireDatabase = require("../db/connection");
const { authorizeUser } = require("../utils/helper");

const router = express.Router();
const contentId = "portfolio";

function readText(value, maxLength, singleLine = false) {
  if (typeof value !== "string" || value.length > maxLength) return null;
  if (singleLine && /[\x00-\x1f\x7f]/.test(value)) return null;
  return value.trim();
}

const normalize = {
  skills(groups) {
    if (!Array.isArray(groups) || groups.length > 24) return undefined;
    const names = new Set();
    const skills = [];
    for (const group of groups) {
      const name = readText(group?.name, 64, true);
      if (!name || names.has(name.toLowerCase()) || !Array.isArray(group.items) ||
          !group.items.length || group.items.length > 24) return undefined;
      const items = group.items.map(item => readText(item, 48, true));
      if (items.some(item => !item) || new Set(items.map(item => item.toLowerCase())).size !== items.length) {
        return undefined;
      }
      names.add(name.toLowerCase());
      skills.push({ name, items });
    }
    return skills;
  },
  about(value) {
    const summary = readText(value?.summary, 2500);
    const details = readText(value?.details ?? "", 6000);
    if (summary && details !== null) return { summary, details };
  },
  profile(value) {
    if (value === null) return null;
    const url = readText(value?.url, 1000, true);
    const publicId = readText(value?.publicId, 200, true);
    if (url && publicId && /^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\//.test(url)) {
      return { url, publicId };
    }
  },
};

const invalid = {
  skills: "Use up to 24 unique groups. Each can contain 1–24 unique skills with up to 48 characters per skill.",
  about: "Enter an About introduction up to 2,500 characters and optional details up to 6,000 characters.",
  profile: "Upload a valid Cloudinary image or restore the default photo.",
};

router.get("/", requireDatabase, async (req, res) => {
  try {
    const content = await Content.findById(contentId).select("-_id").lean();
    res.set("Cache-Control", "no-store").json({ data: content ?? {} });
  } catch {
    res.status(503).json({ message: "Portfolio content is temporarily unavailable." });
  }
});

for (const field of Object.keys(normalize)) {
  router.put("/" + field, authorizeUser, requireDatabase, async (req, res) => {
    const value = normalize[field](req.body?.[field]);
    if (value === undefined) return res.status(400).json({ message: invalid[field] });
    const update = { $set: { [field]: value } };
    try {
      try {
        await Content.updateOne({ _id: contentId }, update, { upsert: true });
      } catch (error) {
        if (error.code !== 11000) throw error;
        // Another editor created the shared document while this request was saving.
        await Content.updateOne({ _id: contentId }, update);
      }
      res.json({ data: { [field]: value } });
    } catch {
      res.status(503).json({ message: "Could not save portfolio content. Please try again." });
    }
  });
}

module.exports = router;
