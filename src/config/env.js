import dotenv from "dotenv";

dotenv.config();

const env = {
  PORT: process.env.PORT || 5000,
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGODB_URI: process.env.MONGODB_URI,
  CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
};

if (!env.MONGODB_URI) {
  throw new Error("MONGODB_URI is missing in environment variable");
  process.exit(1);
}

export default env;
