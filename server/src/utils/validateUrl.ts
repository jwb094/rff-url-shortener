
export function isValidUrl(value: string) {
  try {
    // Parse the value and let URL validate its structure.
    const url = new URL(value);
    // Only HTTP and HTTPS URLs are supported.
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}