// Builds the Express app and exports it. It does not listen or connect to MongoDB,
// so the tests can import it without starting a server (see server.js for that).
const path = require("path");
const express = require("express");
const coursesRouter = require("./routes/courses");

const app = express();

// ----- Application-level middleware (runs for every request) -----

// Built-in: turns a JSON body into req.body
app.use(express.json());

// Custom logger: prints every request, then passes control on with next()
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Built-in: serves everything in /public (index.html, style.css, script.js)
app.use(express.static(path.join(__dirname, "public")));

// ----- Health check (used by the CI test and by Railway) -----
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// ----- Routers -----
app.use("/courses", coursesRouter);

// Any route that didn't match above
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// Error handler (4 arguments). Catches broken JSON bodies and unexpected errors.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Body is not valid JSON" });
  }
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

module.exports = app;
