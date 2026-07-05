/**
 * Supported favicon relation types that can be detected from HTML.
 */
export type FaviconType =
  | "icon"
  | "apple-touch-icon"
  | "mask-icon"
  | "fallback";

/**
 * Represents a favicon candidate discovered in an HTML document.
 *
 * This structure contains the resolved favicon URL, the original relation
 * attribute value, the detected favicon type, and optional icon sizes.
 */
export interface FaviconCandidate {
  /**
   * Absolute URL of the favicon candidate.
   */
  url: string;

  /**
   * Original relation value extracted from the HTML `<link>` tag.
   */
  rel: string;

  /**
   * Detected type of the favicon.
   */
  type: FaviconType;

  /**
   * Optional icon sizes declared in the HTML, for example `16x16` or `32x32`.
   */
  sizes?: string[];
}

/**
 * Result of a favicon lookup operation.
 *
 * Extends the generic favicon candidate with the page URL that was used
 * as the base for resolution and the source of the result.
 */
export interface FaviconResult extends FaviconCandidate {
  /**
   * The page URL from which the favicon lookup was performed.
   */
  pageUrl: string;

  /**
   * Indicates whether the favicon came from an HTML link tag or fallback logic.
   */
  source: "html-link" | "fallback";
}

/**
 * Configuration options for favicon lookup behavior.
 *
 * These options control request timing and the User-Agent header used
 * during the page fetch.
 */
export interface GetFaviconOptions {
  /**
   * Maximum time, in milliseconds, to wait for the page request.
   *
   * Defaults to 5000.
   */
  timeoutMs?: number;

  /**
   * Custom User-Agent header value to send with the request.
   */
  userAgent?: string;
}
