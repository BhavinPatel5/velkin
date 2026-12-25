/** Finds component tags in JSX, Vue, HTML or Lit source, whatever lines they span. */
export type TagAttribute = {
  name: string;
  /** Source text of the value, with its quotes or braces; empty without a value. */
  value: string;
  index: number;
  valueIndex: number;
};

export type OpeningTag = {
  name: string;
  attributes: TagAttribute[];
  index: number;
  /** Position after the closing `>`; null when the end was not found. */
  end: number | null;
};

/** Position after the text that starts with the quote at `start`. */
function skipString(source: string, start: number): number {
  const quote = source[start];
  for (let i = start + 1; i < source.length; i++) {
    const char = source[i];
    if (char === "\\") i++;
    else if (char === quote) return i + 1;
    else if (quote === "`") {
      if (char === "$" && source[i + 1] === "{") i = skipBraces(source, i + 1) - 1;
    } else if (char === "\n") {
      /* An apostrophe in JSX text (`Don't`) does not start a string. */
      return start + 1;
    }
  }
  return source.length;
}

/** Position after the `}` that closes the `{` at `start`. */
function skipBraces(source: string, start: number): number {
  let depth = 0;
  for (let i = start; i < source.length; i++) {
    const char = source[i];
    if (char === '"' || char === "'" || char === "`") i = skipString(source, i) - 1;
    else if (char === "{") depth++;
    else if (char === "}" && --depth === 0) return i + 1;
  }
  return source.length;
}

/** Position after the attribute value at `start`. */
function skipValue(source: string, start: number): number {
  const char = source[start];
  if (char === '"' || char === "'") {
    const close = source.indexOf(char, start + 1);
    return close === -1 ? source.length : close + 1;
  }
  if (char === "{") return skipBraces(source, start);
  if (char === "$" && source[start + 1] === "{") return skipBraces(source, start + 1);
  let i = start;
  while (i < source.length && !/[\s>]/.test(source[i]!)) i++;
  return i;
}

function scanTag(source: string, name: string, index: number): OpeningTag {
  const attributes: TagAttribute[] = [];
  let i = index + 1 + name.length;
  while (i < source.length) {
    const char = source[i]!;
    if (char === ">") return { name, attributes, index, end: i + 1 };
    if (/[\s/]/.test(char)) {
      i++;
      continue;
    }
    const start = i;
    if (char === "{" || char === "$") {
      /* `{...props}`: which attributes it sets is not known. */
      i = Math.max(skipValue(source, i), i + 1);
      attributes.push({
        name: "...",
        value: source.slice(start, i),
        index: start,
        valueIndex: start,
      });
      continue;
    }
    while (i < source.length && !/[\s=>/]/.test(source[i]!)) i++;
    const attribute = { name: source.slice(start, i), value: "", index: start, valueIndex: i };
    const equals = /^\s*=\s*/.exec(source.slice(i, i + 200));
    if (equals) {
      const valueStart = i + equals[0].length;
      i = Math.max(skipValue(source, valueStart), valueStart);
      attribute.valueIndex = valueStart;
      attribute.value = source.slice(valueStart, i);
    }
    attributes.push(attribute);
    if (i === start) i++;
  }
  return { name, attributes, index, end: null };
}

/** Tags deeper inside the attributes of other tags than this are left out, to limit the work. */
const MAX_NESTING = 30;

/** Every opening `<Vu…>` and `<vu-…>` tag, also those inside the attributes of another tag. */
export function findVelkinTags(source: string): OpeningTag[] {
  const tags: OpeningTag[] = [];
  let around: number[] = [];
  /* After a name it is a type argument: `useRef<VuInput>(null)`. */
  for (const match of source.matchAll(/(?<![\w$.])<(Vu[A-Z]\w*|vu-[\w-]+)(?=[\s/>])/g)) {
    around = around.filter((end) => end > match.index);
    if (around.length >= MAX_NESTING) continue;
    const tag = scanTag(source, match[1]!, match.index);
    tags.push(tag);
    if (tag.end === null) break;
    around.push(tag.end);
  }
  return tags;
}
