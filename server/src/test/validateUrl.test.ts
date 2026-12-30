import { describe, expect, it } from "vitest";
import { isValidUrl } from "../utils/validateUrl";

describe("isValidUrl", () => {
  it("accepts HTTP and HTTPS URLs", () => {
    expect(isValidUrl("http://example.com")).toBe(true);
    expect(isValidUrl("https://example.com/path?q=1")).toBe(true);
  });

  it("rejects URLs that use an unsupported protocol", () => {
    expect(isValidUrl("ftp://example.com/file.txt")).toBe(false);
    expect(isValidUrl("javascript:alert(1)")).toBe(false);
  });

  it("rejects strings that are not valid absolute URLs", () => {
    expect(isValidUrl("example.com")).toBe(false);
    expect(isValidUrl("not a url")).toBe(false);
    expect(isValidUrl("")).toBe(false);
  });
});
