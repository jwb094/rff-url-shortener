import type { FormEvent } from "react";

type FormProps = {

  // The original URL entered by the user.
  originalUrl: string;

  // The optional custom slug entered by the user.
  customSlug: string;

  // The optional expiration date string.
  expiresAt: string;

  // The optional UTM source value.
  utmSource: string;

  // The optional UTM medium value.
  utmMedium: string;

  // The optional UTM campaign value.
  utmCampaign: string;

  // Updates the original URL state.
  setOriginalUrl: (value: string) => void;
  // Updates the custom slug state.
  setCustomSlug: (value: string) => void;
  // Updates the expiration date state.
  setExpiresAt: (value: string) => void;

  // Updates each UTM tracking value.
  setUtmSource: (value: string) => void;

  // Updates the UTM medium value.
  setUtmMedium: (value: string) => void;

  // Updates the UTM campaign value.
  setUtmCampaign: (value: string) => void;

  // Submits the form values.
  onSubmit: () => void;
};

function Form({
  originalUrl,
  customSlug,
  expiresAt,
  utmSource,
  utmMedium,
  utmCampaign,
  setOriginalUrl,
  setCustomSlug,
  setExpiresAt,
  setUtmSource,
  setUtmMedium,
  setUtmCampaign,
  onSubmit,
}: FormProps) {
  // Handle form submission without reloading the page.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <form className="flex flex-col gap-3 w-80" onSubmit={handleSubmit}>
      <input
        type="url"
        name="originalUrl"
        placeholder="Original URL"
        required
        value={originalUrl}
        onChange={(event) => setOriginalUrl(event.target.value)}
        className="rounded px-3 py-2 text-black"
      />
      <input
        type="text"
        name="customSlug"
        placeholder="Custom slug"
        value={customSlug}
        onChange={(event) => setCustomSlug(event.target.value)}
        className="rounded px-3 py-2 text-black"
      />
      <input
        type="datetime-local"
        name="expiresAt"
        value={expiresAt}
        onChange={(event) => setExpiresAt(event.target.value)}
        className="rounded px-3 py-2 text-black"
      />
      <input
        type="text"
        name="utmSource"
        placeholder="UTM Source (e.g. google)"
        value={utmSource}
        onChange={(event) => setUtmSource(event.target.value)}
        className="rounded px-3 py-2 text-black"
      />

      <input
        type="text"
        name="utmMedium"
        placeholder="UTM Medium (e.g. email)"
        value={utmMedium}
        onChange={(event) => setUtmMedium(event.target.value)}
        className="rounded px-3 py-2 text-black"
      />

      <input
        type="text"
        name="utmCampaign"
        placeholder="UTM Campaign (e.g. spring_sale)"
        value={utmCampaign}
        onChange={(event) => setUtmCampaign(event.target.value)}
        className="rounded px-3 py-2 text-black"
      />
      <button
        type="submit"
        className="rounded-md bg-slate-400 px-4 py-2 font-medium text-slate-900 transition-colors hover:bg-slate-600 hover:text-white"
      >
        Shorten URL
      </button>
    </form>
  );
}

export default Form;
