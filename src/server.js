import app from "./app.js";
import env from "./config/env.js";
import connectDB from "./config/database.js";

const server = app;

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

startServer();
