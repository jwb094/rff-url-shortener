import dotenv from "dotenv";
import express from "express";
import cors from "cors";
dotenv.config();
import { isValidUrl } from "./utils/validateUrl";
import { generateSlug } from "./utils/slug";
import { validateCustomSlug } from "./utils/validateCustomSlug";
import { validateExpiration } from "./utils/validateExpiration";
import { getCachedUrl, cacheUrl } from "./utils/urlCache";
const app = express();
import { db } from "./db/knex";

//middleware
app.use(cors());
app.use(express.json());

/*
##################################################
||                                              ||
||              Example endpoints               ||
||                                              ||
##################################################
*/

// Root endpoint - Returns a simple hello world message and default client port
app.get("/", async (_req, res) => {
  res.json({ hello: "world", "client-default-port": 3000 });
});

// GET /examples - Fetches all records from the example_foreign_table
app.get("/examples", async (_req, res) => {
  const docs = await db("example_foreign_table").select("*");
  res.json({ docs });
});

// POST /examples - Creates a new record with auth method and name, returns the created document
app.post("/examples", async (req, res) => {
  const { authMethod, name } = req.body;
  const [doc] = await db("example_foreign_table")
    .insert({
      authMethod,
      name,
    })
    .returning("*");
  res.json({ doc });
});

// GET /api/urls/:slug - Fetches slug records url table
app.get("/api/urls/:slug", async (req, res) => {
  // Read the slug from the route parameters
  const slug = req.params.slug;

  // Find the matching record in the urls table
  const retrievedSlug = await db("urls").where({ slug }).first();

  // Return 404 when no matching URL exists
  if (!retrievedSlug) {
    res.status(404).json({
      success: false,
      message: "URL not found",
    });
    return;
  }

  // Return 410 when the URL has expired
  if (
    retrievedSlug.expires_at &&
    new Date(retrievedSlug.expires_at).getTime() <= Date.now()
  ) {
    res.status(410).json({
      success: false,
      message: "URL has expired",
    });
    return;
  }

  res.status(200).json({
    success: true,
    message: "URL retrieved successfully",
    data: retrievedSlug,
  });
});
//GET :slug - redirect slug to original url

// GET /:slug - Redirect using Redis cache
app.get("/:slug", async (req, res) => {
  const slug = req.params.slug;

  // 1. Check Redis first
  let retrievedSlug = await getCachedUrl(slug);

  if (retrievedSlug) {
    console.log("Redis cache HIT:", slug);
  } else {
    console.log("Redis cache MISS:", slug);

    // 2. If not cached, query PostgreSQL
    retrievedSlug = await db("urls").where({ slug }).first();

    if (!retrievedSlug) {
      res.status(404).json({
        success: false,
        message: "URL not found",
      });
      return;
    }

    // 3. Store the result in Redis
    await cacheUrl(retrievedSlug);
  }

  // 4. Check expiration before redirecting
  if (
    retrievedSlug.expires_at &&
    new Date(retrievedSlug.expires_at).getTime() <= Date.now()
  ) {
    res.status(410).json({
      success: false,
      message: "URL has expired",
    });
    return;
  }

  // 5. Redirect to original URL
  res.redirect(retrievedSlug.original_url);
});

// POST /api/urls - Validate an original URL and create a shortened URL
app.post("/api/urls", async (req, res) => {
  const {
    originalUrl,
    customSlug,
    expiresAt,
    utmSource,
    utmMedium,
    utmCampaign,
  } = req.body;


  // Validate the original URL
  if (typeof originalUrl !== "string" || !isValidUrl(originalUrl)) {
    res.status(400).json({
      success: false,
      message: "Invalid URL",
    });
    return;
  }

    const destinationUrl = new URL(originalUrl);

  if (utmSource) {
    destinationUrl.searchParams.set("utm_source", utmSource);
  }

  if (utmMedium) {
    destinationUrl.searchParams.set("utm_medium", utmMedium);
  }

  if (utmCampaign) {
    destinationUrl.searchParams.set("utm_campaign", utmCampaign);
  }


  // Validate the optional expiration date
  if (expiresAt !== undefined && !validateExpiration(expiresAt)) {
    res.status(400).json({
      success: false,
      message: "Invalid expiration date",
    });
    return;
  }

  // Validate the optional custom slug
  if (customSlug !== undefined && !validateCustomSlug(customSlug)) {
    res.status(400).json({
      success: false,
      message: "Invalid custom slug",
    });
    return;
  }

  // Check whether the custom slug is already in use
  if (customSlug !== undefined) {
    const existingSlug = await db("urls").where({ slug: customSlug }).first();

    if (existingSlug) {
      res.status(409).json({
        success: false,
        message: "Custom slug already exists",
      });
      return;
    }
  }

  const shortenUrl = customSlug || generateSlug();

  // Insert the original URL and shortened slug
  const [doc] = await db("urls")
    .insert({
      original_url: destinationUrl.toString(),
      slug: shortenUrl,
      expires_at: expiresAt ?? null,
    })
    .returning("*");

  // Return the created shortened URL
  res.status(201).json({
    success: true,
    message: "URL shortened successfully",
    data: doc,
  });
});

export default app;