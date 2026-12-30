import type { ApiResponse } from "../types/apiResponse";
import type { CreateUrlInput } from "../types/createUrlInput";
import type { Url } from "../types/url";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function createUrl(
  input: CreateUrlInput,
): Promise<ApiResponse<Url>> {
  const response = await fetch(`${API_BASE_URL}/api/urls`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  // Handle failed API responses.
  if (!response.ok) {
    // Read the API's error message when one is provided.
    const errorData = (await response.json()) as { message?: string };

    // Surface the API error, falling back to the HTTP status.
    throw new Error(
      errorData.message ?? `Failed to create URL (${response.status}).`,
    );
  }

  return (await response.json()) as ApiResponse<Url>;
}

export function getShortUrl(slug: string): string {
  return `${API_BASE_URL}/${slug}`;
}
