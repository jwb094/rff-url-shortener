import { describe, it, expect, afterAll } from "vitest";
import request from "supertest";
import { randomUUID } from "node:crypto";

import app from "../rest-api";
import { db } from "../db/knex";

// Group tests for creating shortened URLs.
describe("POST /api/urls", () => {
  // Verify a valid request creates and returns a shortened URL.
  it("should create a shortened URL successfully", async () => {
    // Generate a unique 8-character slug for this test
    const customSlug = `t${randomUUID().replace(/-/g, "").slice(0, 7)}`;

    try {
      const response = await request(app).post("/api/urls").send({
        originalUrl: "https://example.com/products",
        customSlug,
      });

      // Check the HTTP response
      expect(response.status).toBe(201);

      // Check the response body
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("URL shortened successfully");
      expect(response.body.data.slug).toBe(customSlug);
      expect(response.body.data.original_url).toBe(
        "https://example.com/products",
      );
    } finally {
      // Remove only the record created by this test
      await db("urls").where({ slug: customSlug }).del();
    }
  });
  // Verify invalid URL, expiration, and custom-slug inputs are rejected.
  it.each([
    {
      description: "rejects an invalid URL",
      payload: { originalUrl: "not-a-valid-url" },
      expectedMessage: "Invalid URL",
    },
    {
      description: "rejects an invalid expiration date",
      payload: {
        originalUrl: "https://example.com",
        expiresAt: "not-a-date",
      },
      expectedMessage: "Invalid expiration date",
    },
    {
      description: "rejects an invalid custom slug",
      payload: {
        originalUrl: "https://example.com",
        customSlug: "toolongslug",
      },
      expectedMessage: "Invalid custom slug",
    },
  ])("should $description", async ({ payload, expectedMessage }) => {
    const response = await request(app).post("/api/urls").send(payload);

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(expectedMessage);
  });

  // Verify a custom slug cannot be reused.
  it("should reject a duplicate custom slug", async () => {
    const customSlug = `d${randomUUID().replace(/-/g, "").slice(0, 7)}`;

    try {
      // First request: create the URL
      const firstResponse = await request(app).post("/api/urls").send({
        originalUrl: "https://example.com/first",
        customSlug,
      });

      expect(firstResponse.status).toBe(201);

      // Second request: attempt to reuse the same slug
      const secondResponse = await request(app).post("/api/urls").send({
        originalUrl: "https://example.com/second",
        customSlug,
      });

      expect(secondResponse.status).toBe(409);
      expect(secondResponse.body.success).toBe(false);
      expect(secondResponse.body.message).toBe("Custom slug already exists");
    } finally {
      await db("urls").where({ slug: customSlug }).del();
    }
  });
});

// Group tests for looking up a shortened URL by slug.
describe("GET /api/urls/:slug", () => {
  // Verify an existing slug returns its URL record.
  it("should retrieve an existing shortened URL", async () => {
    const slug = `g${randomUUID().replace(/-/g, "").slice(0, 7)}`;

    try {
      await db("urls").insert({
        original_url: "https://example.com/products",
        slug,
      });

      const response = await request(app).get(`/api/urls/${slug}`);

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.slug).toBe(slug);
      expect(response.body.data.original_url).toBe(
        "https://example.com/products"
      );
    } finally {
      await db("urls").where({ slug }).del();
    }
  });

  // Verify an unknown slug returns a not-found response.
  it("should return 404 when the slug does not exist", async () => {
    const slug = `g${randomUUID().replace(/-/g, "").slice(0, 7)}`;

    const response = await request(app).get(`/api/urls/${slug}`);

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("URL not found");
  });
});

// Group tests for redirecting a shortened URL.
describe("GET /:slug", () => {
  // Verify an active slug redirects to its original URL.
  it("should redirect to the original URL", async () => {
    const slug = `r${randomUUID().replace(/-/g, "").slice(0, 7)}`;

    try {
      await db("urls").insert({
        original_url: "https://example.com/products",
        slug,
      });

      const response = await request(app).get(`/${slug}`);

      expect(response.status).toBe(302);
      expect(response.headers.location).toBe(
        "https://example.com/products"
      );
    } finally {
      await db("urls").where({ slug }).del();
    }
  });

  // Verify expired slugs are not redirected.
  it("should return 410 for an expired URL", async () => {
    const slug = `e${randomUUID().replace(/-/g, "").slice(0, 7)}`;

    try {
      await db("urls").insert({
        original_url: "https://example.com/expired",
        slug,
        expires_at: new Date(Date.now() - 60_000),
      });

      const response = await request(app).get(`/${slug}`);

      expect(response.status).toBe(410);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("URL has expired");
    } finally {
      await db("urls").where({ slug }).del();
    }
  });
});

afterAll(async () => {
  await db.destroy();
});
