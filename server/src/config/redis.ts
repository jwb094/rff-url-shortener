
import { createClient } from "redis";

const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";

export const redisClient = createClient({
  url: redisUrl,
});

// Log connection errors without crashing the application
redisClient.on("error", (error) => {
  console.error("Redis connection error:", error);
});

// Establish the Redis connection
export const connectRedis = async (): Promise<void> => {
  if (!redisClient.isOpen) {
    await redisClient.connect();
    console.log("Redis connected successfully");
  }
};
