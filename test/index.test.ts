import { afterEach, describe, expect, it, vi } from "vitest";
import { extractFaviconCandidates, getWebsiteFavicon } from "../src/index.ts";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("extractFaviconCandidates", () => {
  it("returns a mask-icon favicon candidate", () => {
    const result = extractFaviconCandidates(
      `<link rel="mask-icon" href="/mask.svg">`,
      "https://example.com",
    );

    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({
      url: "https://example.com/mask.svg",
      rel: "mask-icon",
      type: "mask-icon",
    });
  });

  it("skips tags when rel or href is missing", () => {
    const result = extractFaviconCandidates(`<link rel="icon">`, "https://example.com");

    expect(result).toEqual([]);
  });

  it("skips tags when rel and href values are empty", () => {
    const result = extractFaviconCandidates(`<link rel="" href="">`, "https://example.com");

    expect(result).toEqual([]);
  });
});

describe("getWebsiteFavicon", () => {
  it("accepts a URL instance as input", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(`<html><head><link rel="icon" href="/favicon.svg"></head></html>`, {
          status: 200,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      ),
    );

    const result = await getWebsiteFavicon(new URL("https://example.com"));

    expect(result).toMatchObject({
      url: "https://example.com/favicon.svg",
      type: "icon",
      source: "html-link",
      pageUrl: "https://example.com/",
    });
  });

  it("throws for empty input", async () => {
    await expect(getWebsiteFavicon("   ")).rejects.toThrow("Input URL is empty");
  });

  it("returns fallback when response is not ok", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("", {
          status: 404,
          headers: { "content-type": "text/plain" },
        }),
      ),
    );

    const result = await getWebsiteFavicon("https://example.com");

    expect(result).toMatchObject({
      url: "https://example.com/favicon.ico",
      type: "fallback",
      source: "fallback",
      pageUrl: "https://example.com/",
    });
  });

  it("returns fallback when content type is not HTML", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("<html></html>", {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      ),
    );

    const result = await getWebsiteFavicon("https://example.com");

    expect(result).toMatchObject({
      url: "https://example.com/favicon.ico",
      type: "fallback",
      source: "fallback",
      pageUrl: "https://example.com/",
    });
  });

  it("returns fallback when no favicon links are found", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("<html><head></head></html>", {
          status: 200,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
      ),
    );

    const result = await getWebsiteFavicon("https://example.com");

    expect(result).toMatchObject({
      url: "https://example.com/favicon.ico",
      type: "fallback",
      source: "fallback",
      pageUrl: "https://example.com/",
    });
  });

  it("returns fallback when fetch throws", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("network error")));

    const result = await getWebsiteFavicon("https://example.com");

    expect(result).toMatchObject({
      url: "https://example.com/favicon.ico",
      type: "fallback",
      source: "fallback",
      pageUrl: "https://example.com/",
    });
  });
});
