const { performance } = require("node:perf_hooks");

function logRequest(req, res, next) {
  const start = performance.now();
  const path = req.path;

  function writeLog() {
    res.off("finish", writeLog);
    res.off("close", writeLog);
    console.log(JSON.stringify({
      event: "http_request",
      timestamp: new Date().toISOString(),
      method: req.method,
      path,
      status: res.headersSent ? res.statusCode : null,
      durationMs: Math.round((performance.now() - start) * 100) / 100,
      outcome: res.writableFinished ? "completed" : "interrupted",
    }));
  }

  res.once("finish", writeLog);
  res.once("close", writeLog);
  next();
}

module.exports = logRequest;
