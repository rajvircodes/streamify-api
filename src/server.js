import app from "./app.js";
import http from "http";
import env from "./config/env.js";
import connectDB from "./config/database.js";

const server = http.createServer(app);
const startServer = async () => {
  try {
    await connectDB();

    server.listen(env.PORT, () => {
      console.log(`Server is running on port: ${env.PORT}`);
      console.log(`Environment: ${env.NODE_ENV}`);
    });
  } catch (error) {
    console.error("Server startup failed", error.message);
    process.exit(1);
  }
};

// Database connection event listener
import mongoose from "mongoose";

mongoose.connection.on("connected", () => {
  console.log("Database connection established");
});

mongoose.connection.on("disconnect", () => {
  console.log("Database disconnected");
});

mongoose.connection.on("error", (error) => {
  console.log("Database Error:", error.message);
});

// Graceful shutdown

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    try {
      await mongoose.connection.close();
      console.log("Database connection closed");
      process.exit(0);
    } catch (error) {
      console.log("Shutdown error", error.message);
      process.exit(1);
    }
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

// start server
startServer();
