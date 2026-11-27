const { Schema, model } = require("mongoose");

const options = { _id: false };
const contentSchema = new Schema({
  _id: String,
  skills: {
    type: [new Schema({ name: String, items: [String] }, options)],
    default: undefined,
  },
  about: new Schema({ summary: String, details: String }, options),
  profile: new Schema({ url: String, publicId: String }, options),
}, { versionKey: false });

module.exports = model("PortfolioContent", contentSchema);
