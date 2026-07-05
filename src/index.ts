import type { FaviconCandidate, FaviconResult, FaviconType, GetFaviconOptions } from "./types.ts";

const SUPPORTED_RELS = new Set([
  "icon",
  "shortcut icon",
  "shortcut-icon",
  "apple-touch-icon",
  "apple-touch-icon-precomposed",
  "mask-icon",
]);

function getFaviconType(rels: string[]): FaviconType {
  if (rels.some((rel) => rel.includes("apple-touch-icon"))) {
    return "apple-touch-icon";
  }

  if (rels.some((rel) => rel.includes("mask-icon"))) {
    return "mask-icon";
  }

  return "icon";
}

function normalizeInput(input: string | URL): URL {
  if (input instanceof URL) {
    return input;
  }

  const value = input.trim();

  if (!value) {
    throw new TypeError("Input URL is empty");
  }

  try {
    return new URL(value);
  } catch {
    return new URL(`https://${value}`);
  }
}

function toAbsoluteUrl(href: string, pageUrl: string): string | null {
  try {
    return new URL(href, pageUrl).toString();
  } catch {
    return null;
  }
}

export function extractFaviconCandidates(html: string, pageUrl: string): FaviconCandidate[] {
  const candidates: FaviconCandidate[] = [];
  const baseUrl = normalizeInput(pageUrl).toString();

  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = match[0];
    const relMatch = tag.match(/\brel\s*=\s*(['"])(.*?)\1/i);
    const hrefMatch = tag.match(/\bhref\s*=\s*(['"])(.*?)\1/i);

    if (!relMatch || !hrefMatch) {
      continue;
    }

    const relValue = relMatch[2];
    const hrefValue = hrefMatch[2];

    if (!relValue || !hrefValue) {
      continue;
    }

    const rels = relValue.toLowerCase().split(/\s+/).filter(Boolean);

    if (!rels.some((rel) => SUPPORTED_RELS.has(rel))) {
      continue;
    }

    const sizesMatch = tag.match(/\bsizes\s*=\s*(['"])(.*?)\1/i);
    const sizesValue = sizesMatch?.[2];
    const sizes = sizesValue ? sizesValue.split(/\s+/).filter(Boolean) : undefined;

    const absoluteUrl = toAbsoluteUrl(hrefValue, baseUrl);

    if (!absoluteUrl) {
      continue;
    }

    candidates.push({
      url: absoluteUrl,
      rel: rels.join(" "),
      type: getFaviconType(rels),
      sizes,
    });
  }

  return candidates;
}

export async function getWebsiteFavicon(
  input: string | URL,
  options: GetFaviconOptions = {},
): Promise<FaviconResult> {
  const timeoutMs = options.timeoutMs ?? 5000;
  const pageUrl = normalizeInput(input);

  const fallback: FaviconResult = {
    url: new URL("/favicon.ico", pageUrl).toString(),
    rel: "fallback",
    type: "fallback",
    pageUrl: pageUrl.toString(),
    source: "fallback",
  };

  try {
    const response = await fetch(pageUrl, {
      headers: {
        accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "user-agent": options.userAgent ?? "get-website-favicon/0.1.0",
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return fallback;
    }

    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      return fallback;
    }

    const html = await response.text();
    const candidates = extractFaviconCandidates(html, pageUrl.toString());

    const first = candidates[0];

    if (!first) {
      return fallback;
    }

    return {
      ...first,
      pageUrl: pageUrl.toString(),
      source: "html-link",
    };
  } catch {
    return fallback;
  }
}

export * from "./types.ts";
