
import dotenv from "dotenv";
dotenv.config();

import app from "./rest-api";
import { connectRedis } from "./config/redis";

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectRedis();

    app.listen(PORT, () => {
      console.log(`Server has started on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
