/**
 * URL scheme guard for consumer- or data-supplied URLs bound into navigable
 * sinks (`<a href>`, `<iframe src>`, `<embed src>`).
 *
 * Lit escapes attribute values but does not validate URL schemes, so
 * `href="javascript:alert(1)"` executes on click and `<iframe src="javascript:…">`
 * executes immediately, in the host page's origin. Route every such binding
 * through {@link safeUrl} and bind the result with `ifDefined(...)` so a
 * rejected URL removes the attribute instead of rendering it.
 */
import { devWarn } from "./dev-warn.js";

/** Schemes that are safe to navigate to from a link. */
export const SAFE_LINK_SCHEMES: readonly string[] = [
  "http",
  "https",
  "mailto",
  "tel",
  "sms",
  "ftp",
  "blob",
];

/** Schemes that are safe as an embedded document (`<iframe>` / `<embed>`) source. */
export const SAFE_EMBED_SCHEMES: readonly string[] = ["http", "https", "blob"];

export interface SafeUrlOptions {
  /** Allowed URL schemes (lowercase, no colon). Defaults to {@link SAFE_LINK_SCHEMES}. */
  schemes?: readonly string[];
  /**
   * `data:` URLs are rejected unless their MIME type matches this pattern,
   * e.g. `/^image\//` for previews or `/^application\/pdf$/` for PDF frames.
   */
  allowDataMime?: RegExp;
  /** Label for the dev-only warning emitted when a URL is rejected. */
  source?: string;
}

const SCHEME_RE = /^([a-z][a-z0-9+.-]*):/;
// Browsers strip ASCII tab/newline anywhere in a URL and C0 controls/space at
// the edges before parsing the scheme, so `java\tscript:` is still javascript.
// eslint-disable-next-line no-control-regex
const IGNORED_CHARS_RE = /[\u0000- \u007F]+/g;

/** Lowercased scheme of `url`, or `null` for relative / scheme-less URLs. */
export function urlScheme(url: string): string | null {
  const normalized = url.replace(IGNORED_CHARS_RE, "").toLowerCase();
  const match = SCHEME_RE.exec(normalized);
  return match ? match[1]! : null;
}

function dataMime(url: string): string {
  const normalized = url.replace(IGNORED_CHARS_RE, "");
  const body = normalized.slice(normalized.indexOf(":") + 1);
  const end = body.search(/[;,]/);
  return (end === -1 ? body : body.slice(0, end)).toLowerCase();
}

/**
 * Returns `url` (trimmed) when it is relative or uses an allowed scheme,
 * otherwise `undefined`. Empty / nullish input returns `undefined`.
 */
export function safeUrl(
  url: string | null | undefined,
  options: SafeUrlOptions = {},
): string | undefined {
  if (url == null) return undefined;
  const raw = String(url).trim();
  if (!raw) return undefined;

  const scheme = urlScheme(raw);
  if (scheme === null) return raw;

  if (scheme === "data") {
    if (options.allowDataMime?.test(dataMime(raw))) return raw;
  } else if ((options.schemes ?? SAFE_LINK_SCHEMES).includes(scheme)) {
    return raw;
  }

  devWarn(
    options.source ?? "safeUrl",
    `Blocked URL with disallowed scheme "${scheme}:". Allowed: ${(options.schemes ?? SAFE_LINK_SCHEMES).join(", ")}.`,
  );
  return undefined;
}
