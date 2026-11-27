const mongoose = require("mongoose");

let pendingConnection;

async function requireDatabase(req, res, next) {
  try {
    if (mongoose.connection.readyState !== 1) {
      if (!pendingConnection) {
        pendingConnection = mongoose.connect(process.env.DB_URL, {
          serverSelectionTimeoutMS: 5000,
        }).finally(() => {
          pendingConnection = undefined;
        });
      }
      await pendingConnection;
    }
  } catch (error) {
    console.error("MongoDB connection failed", error.name);
    return res.status(503).json({ status: false, message: "Database unavailable" });
  }
  next();
}

module.exports = requireDatabase;
