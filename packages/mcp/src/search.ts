import { findByText, loadVelkinComponentsCached, type VelkinComponentEntry } from "./catalog.js";
import { getDesignRules, WITHOUT_DESIGN_RULES } from "./design-rules.js";
import { RECIPES } from "./recipes.js";
import { SCREENS } from "./screens.js";
import { COMPONENT_WORDS } from "./search-words.js";

/** Words that say nothing about what is wanted. */
const EMPTY_WORDS = new Set(
  (
    "a an the and or of for to in on with without that this it its i we you my our your their his her me us " +
    "is are be was were will would can could should may must do does did has have had get gets got " +
    "need needs want wants like let lets make makes build create add use using show shows display displays " +
    "some any each every one ones there here from by at as into than then so if when while where which who " +
    "what how user users people person app page component element ui velkin vu something please"
  ).split(" "),
);

/** Words that mean the same here. */
const SAME: Record<string, string> = {
  pick: "choose",
  select: "choose",
  screen: "page",
  colour: "color",
  remove: "delete",
  image: "photo",
  picture: "photo",
  attach: "upload",
  change: "edit",
  update: "edit",
  modify: "edit",
  mouseover: "hover",
};

/** `Categories` → `category`, `deleting`, `deletes` and `delete` → `delet`. */
function stem(word: string): string {
  /* “Pricing” is a page, “price” a number. */
  if (word.length < 4 || word === "pricing") return word;
  const base = word
    .replace(/ies$/, "y")
    .replace(/(?<!s)s$/, "")
    .replace(/(?<=\w{3})(ing|ed)$/, "");
  return base.length > 3 ? base.replace(/e$/, "") : base;
}

/** Every word of `text`, in its basic form. */
function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/\bon\s*(?:\/|-|and|or)?\s*off\b/g, "onoff")
    .replace(/['’]s\b/g, "")
    .replace(/\bmouse over\b/g, "hover")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((word) => stem(SAME[word] ?? SAME[word.replace(/s$/, "")] ?? word));
}

const EMPTY = new Set([...EMPTY_WORDS].flatMap(wordsOf));
const keyWords = (text: string) => wordsOf(text).filter((word) => !EMPTY.has(word));
const phrasesOf = (asks: string) => asks.split(",").map(wordsOf);

/** Score of the `words` that belong to a phrase of which nothing is missing. */
function scorePhrases(words: Set<string>, phrases: string[][]) {
  const best = new Map<string, number>();
  const matched: string[][] = [];
  for (const phrase of phrases) {
    if (!phrase.every((word) => words.has(word))) continue;
    matched.push(phrase);
    /* A longer phrase is more certain. */
    const score = 8 + 3 * (phrase.length - 1);
    const telling = phrase.filter((word) => !EMPTY.has(word));
    for (const word of telling.length ? telling : phrase) {
      best.set(word, Math.max(best.get(word) ?? 0, score));
    }
  }
  return { best, matched };
}

type Indexed = {
  entry: VelkinComponentEntry;
  name: string[];
  phrases: string[][];
  text: Set<string>;
  isPart: boolean;
};

/** Only useful inside another component, or in an app with an AI agent. */
const PART = /(^|-)(item|listitem|column)$|^flow-|^kanban-|^scheduler-/;
const FOR_AGENTS = /\b(agents?|ai|chats?|assistant|prompts?|composer|tokens|mcp)\b/i;

let index: {
  source: VelkinComponentEntry[];
  items: Indexed[];
  rarity: Map<string, number>;
} | null = null;

function getIndex() {
  const source = loadVelkinComponentsCached();
  if (index?.source === source) return index;
  const items = source.map((entry): Indexed => {
    const rule = getDesignRules(entry.slug)?.[0] ?? "";
    return {
      entry,
      name: wordsOf(entry.slug),
      phrases: COMPONENT_WORDS[entry.slug] ? phrasesOf(COMPONENT_WORDS[entry.slug]!) : [],
      text: new Set(keyWords(`${entry.summary} ${rule}`)),
      isPart: WITHOUT_DESIGN_RULES.includes(entry.slug) || PART.test(entry.slug),
    };
  });
  /* 1 for a word that one component has, near 0 for a word that most have. */
  const count = new Map<string, number>();
  for (const { name, text } of items) {
    for (const word of new Set([...name, ...text])) count.set(word, (count.get(word) ?? 0) + 1);
  }
  const rarity = new Map(
    [...count].map(([word, n]) => [word, Math.log(items.length / n) / Math.log(items.length)]),
  );
  index = { source, items, rarity };
  return index;
}

export type ComponentHit = {
  entry: VelkinComponentEntry;
  score: number;
  reasons: string[];
  /** Only words of its description match. */
  weak: boolean;
  /** Share of the request that its name and phrases explain, 0 to 1. */
  explains: number;
  /** The part of a long request that it is for. */
  part?: string;
};

/** The words that a match has to explain. */
const tellingWords = (request: string) =>
  new Set(keyWords(request).filter((word) => word !== "page"));
const shareOf = (telling: Set<string>, explained: Iterable<string>) =>
  telling.size ? [...explained].filter((word) => telling.has(word)).length / telling.size : 1;

/** From this many telling words on, a request with several parts is read part by part. */
const LONG_FROM = 8;

/**
 * “Checkout page: address form, payment method, cart with quantity” → the page, then its parts.
 * A short request stays whole.
 */
function partsOf(request: string): string[] {
  const parts = request
    .split(/[:;,.\n]|\swith\s/)
    .map((part) => part.trim())
    .filter((part) => tellingWords(part).size);
  return parts.length > 2 && tellingWords(request).size >= LONG_FROM ? parts : [request];
}

/** Components for a request in plain words, best first; weak matches are left out. */
export function rankComponents(request: string): ComponentHit[] {
  const parts = partsOf(request);
  const aboutAgents = FOR_AGENTS.test(request);
  if (parts.length === 1) return rankFor(request, aboutAgents);

  /* The best one for each part, then the second best ones, and so on. */
  const perPart = parts.map((part) =>
    rankFor(part, aboutAgents)
      .filter((hit) => !hit.weak)
      .map((hit) => ({ ...hit, part })),
  );
  const found = new Map<string, ComponentHit>();
  for (let place = 0; perPart.some((hits) => hits.length > place); place++) {
    for (const hit of perPart.map((hits) => hits[place])) {
      if (hit && !found.has(hit.entry.slug)) found.set(hit.entry.slug, hit);
    }
  }
  return [...found.values()];
}

function rankFor(request: string, aboutAgents: boolean): ComponentHit[] {
  const { items, rarity } = getIndex();
  const all = new Set(wordsOf(request));
  const telling = tellingWords(request);

  const hits = items.flatMap(({ entry, name, phrases, text, isPart }): ComponentHit[] => {
    const { best, matched } = scorePhrases(all, phrases);
    const reasons = matched.map((phrase) => `asked for as “${phrase.join(" ")}”`);
    const named = name.every((word) => all.has(word));
    if (named) {
      reasons.unshift("named in the request");
      for (const word of name) best.set(word, Math.max(best.get(word) ?? 0, 9 + 3 * name.length));
    }
    let score = 0;
    const inText: string[] = [];
    for (const word of all) {
      const rare = EMPTY.has(word) ? 0 : (rarity.get(word) ?? 0);
      const asText = text.has(word) ? 3 * rare : 0;
      const asName = !named && name.includes(word) ? 5 * rare : 0;
      if (asText > 1) inText.push(word);
      score += Math.max(best.get(word) ?? 0, asText + asName);
    }
    if (inText.length) reasons.push(`described with ${inText.join(", ")}`);
    if (!named && isPart) score *= 0.4;
    if (!named && !matched.length && !aboutAgents && isForAgents(entry)) score *= 0.4;
    if (score < 2) return [];
    const weak = !named && !matched.length;
    return [{ entry, score, reasons, weak, explains: shareOf(telling, best.keys()) }];
  });
  hits.sort(
    (a, b) =>
      b.score - a.score ||
      Number(a.entry.tier === "pro") - Number(b.entry.tier === "pro") ||
      a.entry.slug.length - b.entry.slug.length,
  );
  const top = hits[0]?.score ?? 0;
  return hits.filter((hit) => !hit.weak || hit.score >= top * 0.5);
}

const isForAgents = ({ slug, summary }: VelkinComponentEntry) =>
  slug.startsWith("chat") || FOR_AGENTS.test(summary);

export type StartingPoint = {
  title: string;
  description: string;
  components: string[];
  tier: "free" | "pro";
  /** For `get_recipes`. */
  recipe?: string;
  /** The recipe is a complete page, in files. */
  completePage?: boolean;
  /** Paragraph of `design-guidelines.md`, when there is no recipe. */
  guide?: string;
};

/** Recipes and page patterns for a request in plain words, best first. */
export function rankStartingPoints(
  request: string,
): Array<{ point: StartingPoint; explains: number }> {
  const parts = partsOf(request);
  const telling = tellingWords(request);
  const points = [
    ...RECIPES.map(({ id, title, description, components, tier, files, asks }) => ({
      asks,
      point: {
        title,
        description,
        components,
        tier,
        recipe: id,
        completePage: files ? true : undefined,
      } as StartingPoint,
    })),
    ...SCREENS.map(({ asks, ...screen }) => ({
      asks,
      point: { ...screen, tier: "free", guide: screen.title } as StartingPoint,
    })),
  ];
  return points
    .map(({ asks, point }) => {
      const phrases = phrasesOf(asks);
      const explained = new Set<string>();
      let score = 0;
      for (const [i, part] of parts.entries()) {
        const { best } = scorePhrases(new Set(wordsOf(part)), phrases);
        for (const word of best.keys()) explained.add(word);
        /* The first part of a long request names the page. */
        const weight = i === 0 && parts.length > 1 ? 3 : 1;
        score += weight * [...best.values()].reduce((sum, value) => sum + value, 0);
      }
      const name = wordsOf(point.recipe ?? point.title);
      const named = telling.size > 0 && [...telling].every((word) => name.includes(word));
      if (named) score += 20;
      return {
        point,
        score: score && score + (point.completePage ? 1 : 0),
        explains: named ? 1 : shareOf(telling, explained),
      };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Share of a request that the answer explains, 0 to 1. For a long request the share of its parts
 * that something was found for: no single component explains many of its words.
 */
export function explainedShare(
  request: string,
  hits: ComponentHit[],
  points: Array<{ point: StartingPoint; explains: number }>,
): number {
  const parts = partsOf(request);
  if (parts.length === 1) return Math.max(points[0]?.explains ?? 0, hits[0]?.explains ?? 0);
  const forPart = new Set(hits.map((hit) => hit.part));
  return (
    parts.filter((part) => forPart.has(part) || rankStartingPoints(part).length).length /
    parts.length
  );
}

/** Everything there is to choose from, for a request the words do not settle. */
export function listChoices() {
  const components: Record<string, string[]> = {};
  for (const { entry, isPart } of getIndex().items) {
    if (!isPart) (components[entry.category ?? "Other"] ??= []).push(entry.slug);
  }
  return {
    recipes: RECIPES.map(({ id }) => id),
    pagePatterns: SCREENS.map(({ title }) => title),
    components: Object.fromEntries(
      Object.entries(components).map(([category, slugs]) => [category, slugs.join(", ")]),
    ),
  };
}

/** Components for a name, a part of a name, an import path or plain words, best first. */
export function searchCatalog(request: string): VelkinComponentEntry[] {
  const ranked = rankComponents(request);
  return [
    ...new Set([
      ...ranked.filter((hit) => !hit.weak).map((hit) => hit.entry),
      ...findByText(loadVelkinComponentsCached(), request),
      ...ranked.map((hit) => hit.entry),
    ]),
  ];
}
