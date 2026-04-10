const express = require("express");
const cors = require("cors");
const tasksRouter = require("./routes/tasks");
const errorHandler = require("./middleware/errorHandler");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/tasks", tasksRouter);

app.get("/health", (req, res) => {
  const mongoose = require("mongoose");
  res.json({
    status: "ok",
    db: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Express 5: async errors bubble up automatically — just register the handler
app.use(errorHandler);

module.exports = app;
