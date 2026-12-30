
import { redisClient } from "../config/redis";

const DEFAULT_CACHE_TTL = 300;

// Retrieve a URL record from Redis
export const getCachedUrl = async (slug: string) => {
  // Allow the API to work when Redis is unavailable
  if (!redisClient.isReady) {
    return null;
  }

  try {
    const cachedUrl = await redisClient.get(`url:${slug}`);

    if (!cachedUrl) {
      return null;
    }

    return JSON.parse(cachedUrl);
  } catch (error) {
    console.error("Redis cache read failed:", error);
    return null;
  }
};

// Store a URL record in Redis
export const cacheUrl = async (url: any) => {
  // Skip caching when Redis is unavailable
  if (!redisClient.isReady) {
    return;
  }

  try {
    let ttl = DEFAULT_CACHE_TTL;

    if (url.expires_at) {
      const remainingSeconds = Math.ceil(
        (new Date(url.expires_at).getTime() - Date.now()) / 1000
      );

      if (remainingSeconds <= 0) {
        return;
      }

      ttl = Math.min(ttl, remainingSeconds);
    }

    await redisClient.set(`url:${url.slug}`, JSON.stringify(url), {
      EX: ttl,
    });
  } catch (error) {
    console.error("Redis cache write failed:", error);
  }
};
