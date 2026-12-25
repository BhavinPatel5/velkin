import { html } from "lit";
import type { VuChatSource } from "./chat-types.js";

/** Host name without "www.", or "" when the address can't be parsed. */
export function sourceDomain(url: string | undefined): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\.|\.$/g, "");
  } catch {
    return "";
  }
}

/** Second-level labels that belong to a country ending ("co.uk", "com.au"). */
const COUNTRY_SECOND_LEVEL = new Set(
  "ac co com edu go gob gouv gov govt ltd mil ne net nom or org plc sch".split(" "),
);

/** Short name for a source chip: its site, or its title when there is no address. */
export function sourceShortName(source: VuChatSource): string {
  const domain = sourceDomain(source.url);
  if (!domain) return source.title;
  if (domain.startsWith("[") || /^\d+(\.\d+){3}$/.test(domain)) return domain;
  const parts = domain.split(".");
  /* "developer.mozilla.org" → "mozilla"; "github.com" → "github"; "bbc.co.uk" → "bbc". */
  const [name, second, top] = parts.slice(-3);
  if (parts.length > 2 && top!.length === 2 && COUNTRY_SECOND_LEVEL.has(second!)) return name!;
  return parts.length > 1 ? parts[parts.length - 2]! : domain;
}

/** Letter badge standing in for a site icon (no network request). */
export function renderSourceBadge(source: VuChatSource) {
  const name = sourceShortName(source) || "?";
  return html`<span class="source-badge" aria-hidden="true">${name.charAt(0).toUpperCase()}</span>`;
}
