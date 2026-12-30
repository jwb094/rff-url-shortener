import Form from "../components/Form";
import { useState } from "react";
import { createUrl, getShortUrl } from "../services/UrlService";

function HomePage() {
  const [originalUrl, setOriginalUrl] = useState<string>("");
  const [customSlug, setCustomSlug] = useState<string>("");
  const [expiresAt, setExpiresAt] = useState<string>("");
  //URL returned by the backend
  const [shortenedUrl, setShortenedUrl] = useState<string>("");
  //error message from response if request fails
  const [error, setError] = useState<string>("");

  // UTM campaign values entered in the form.
  const [utmSource, setUtmSource] = useState<string>("");
  const [utmMedium, setUtmMedium] = useState<string>("");
  const [utmCampaign, setUtmCampaign] = useState<string>("");

  // Tracks whether the shortened URL has been copied.
  const [copied, setCopied] = useState<boolean>(false);
  async function handleSubmit() {
    setError("");
    setShortenedUrl("");
    setCopied(false);

    const req = {
      // Include the original URL provided by the user.
      originalUrl,
      // Add a custom slug only when one was entered.
      ...(customSlug && { customSlug }),
      // Convert the optional expiration date to ISO format.
      ...(expiresAt && { expiresAt: new Date(expiresAt).toISOString() }),
      // Include UTM source when provided.
      ...(utmSource && { utmSource }),
      // Include UTM medium when provided.
      ...(utmMedium && { utmMedium }),
      // Include UTM campaign when provided.
      ...(utmCampaign && { utmCampaign }),
    };

    try {
      // Send the URL details to the API.
      const result = await createUrl(req);

      // Ensure the API returned the created URL data.
      if (!result.data) {
        throw new Error("The server returned no URL data.");
      }

      setShortenedUrl(getShortUrl(result.data.slug));
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Failed to create URL.",
      );
    }
  }

  async function handleCopy() {
    setError("");
    try {
      // Copy the shortened URL to the clipboard.
      await navigator.clipboard.writeText(shortenedUrl);
      setCopied(true);
    } catch {
      setError("Unable to copy URL. Please copy it manually.");
    }
  }

  return (
    <div className="min-h-screen bg-slate-300 text-black flex justify-center items-center flex-col space-x-4 ">
      <h1 className="mb-2 text-4xl font-bold tracking-tight text-slate-900">
        URL Shortener
      </h1>
      <p className="italic text-[18px] text-center my-8">
        Create a short, shareable link with an optional custom slug and
        expiration.
      </p>
      <Form
        originalUrl={originalUrl}
        customSlug={customSlug}
        expiresAt={expiresAt}
        setOriginalUrl={setOriginalUrl}
        setCustomSlug={setCustomSlug}
        setExpiresAt={setExpiresAt}
        utmSource={utmSource}
        utmMedium={utmMedium}
        utmCampaign={utmCampaign}
        setUtmSource={setUtmSource}
        setUtmMedium={setUtmMedium}
        setUtmCampaign={setUtmCampaign}
        onSubmit={handleSubmit}
      />

      {/* Show the shortened URL after it has been created. */}
      {shortenedUrl && (
        <>
          <p className="mt-4">
            Short URL:{" "}
            <a
              href={shortenedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 underline"
            >
              {shortenedUrl}
            </a>
          </p>

          <button
            type="button"
            onClick={handleCopy}
            className="mt-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            {copied ? "Copied!" : "Copy URL"}
          </button>
        </>
      )}

      {error && <p className="mt-4 text-red-700">{error}</p>}
    </div>
  );
}

export default HomePage;
