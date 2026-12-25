/** One row of a line diff. `a` / `b` are 0-based line indexes in the original / modified text. */
export type DiffRow =
  { type: "same"; a: number; b: number } | { type: "del"; a: number } | { type: "add"; b: number };

/** A run of changes with its surrounding context. */
export type DiffHunk = {
  rows: DiffRow[];
  /** 1-based first line and line count on each side (unified-diff header numbers). */
  aStart: number;
  aCount: number;
  bStart: number;
  bCount: number;
};

/** Above this many line comparisons the diff falls back to "replace everything". */
const MAX_CELLS = 4_000_000;

const splitLines = (text: string) =>
  text === "" ? [] : text.replace(/\r\n?/g, "\n").replace(/\n$/, "").split("\n");

/** Line diff by longest common subsequence (after trimming the shared head and tail). */
export function diffLines(original: string, modified: string): DiffRow[] {
  const a = splitLines(original);
  const b = splitLines(modified);
  let head = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  let tail = 0;
  while (
    tail < a.length - head &&
    tail < b.length - head &&
    a[a.length - 1 - tail] === b[b.length - 1 - tail]
  ) {
    tail++;
  }
  const rows: DiffRow[] = [];
  for (let i = 0; i < head; i++) rows.push({ type: "same", a: i, b: i });

  const n = a.length - head - tail;
  const m = b.length - head - tail;
  if (n * m > MAX_CELLS) {
    for (let i = 0; i < n; i++) rows.push({ type: "del", a: head + i });
    for (let j = 0; j < m; j++) rows.push({ type: "add", b: head + j });
  } else {
    /* lcs[i][j] = LCS length of a[head+i..] and b[head+j..] (flat array, row-major). */
    const w = m + 1;
    const lcs = new Uint32Array((n + 1) * w);
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        lcs[i * w + j] =
          a[head + i] === b[head + j]
            ? lcs[(i + 1) * w + j + 1]! + 1
            : Math.max(lcs[(i + 1) * w + j]!, lcs[i * w + j + 1]!);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (a[head + i] === b[head + j]) {
        rows.push({ type: "same", a: head + i, b: head + j });
        i++;
        j++;
      } else if (lcs[(i + 1) * w + j]! >= lcs[i * w + j + 1]!) {
        rows.push({ type: "del", a: head + i++ });
      } else {
        rows.push({ type: "add", b: head + j++ });
      }
    }
    while (i < n) rows.push({ type: "del", a: head + i++ });
    while (j < m) rows.push({ type: "add", b: head + j++ });
  }

  for (let k = tail; k > 0; k--) {
    rows.push({ type: "same", a: a.length - k, b: b.length - k });
  }
  return rows;
}

/** Groups changed rows into hunks with `context` unchanged lines around them. */
export function buildHunks(rows: DiffRow[], context = 3): DiffHunk[] {
  const changed = rows.map((r, i) => (r.type === "same" ? -1 : i)).filter((i) => i >= 0);
  if (!changed.length) return [];
  const ranges: [number, number][] = [];
  for (const i of changed) {
    const from = Math.max(0, i - context);
    const to = Math.min(rows.length - 1, i + context);
    const last = ranges[ranges.length - 1];
    if (last && from <= last[1] + 1) last[1] = Math.max(last[1], to);
    else ranges.push([from, to]);
  }
  return ranges.map(([from, to]) => {
    const slice = rows.slice(from, to + 1);
    const aRows = slice.filter((r) => r.type !== "add") as { a: number }[];
    const bRows = slice.filter((r) => r.type !== "del") as { b: number }[];
    /* A side with no lines in the hunk starts after the preceding line (unified-diff convention). */
    const before = rows.slice(0, from);
    const aPrev = before.filter((r) => r.type !== "add").length;
    const bPrev = before.filter((r) => r.type !== "del").length;
    return {
      rows: slice,
      aStart: aRows.length ? aRows[0]!.a + 1 : aPrev,
      aCount: aRows.length,
      bStart: bRows.length ? bRows[0]!.b + 1 : bPrev,
      bCount: bRows.length,
    };
  });
}

/** Added / removed line counts. */
export function diffStats(rows: DiffRow[]): { added: number; removed: number } {
  let added = 0;
  let removed = 0;
  for (const r of rows) {
    if (r.type === "add") added++;
    else if (r.type === "del") removed++;
  }
  return { added, removed };
}

/** The line ending of each line of `text`; empty for a last line without a final newline. */
const lineEndings = (text: string): string[] =>
  [...text.matchAll(/([^\r\n]*)(\r\n|\r|\n|$)/g)].filter((m) => m[0]).map((m) => m[2]!);

/**
 * Text after applying only the hunks in `keep` (others revert to the original lines).
 * Line endings and the final newline are not rows of the diff, so they follow `modified`, except
 * that undoing the hunk at the end of the file also restores the original final newline.
 */
export function applyHunks(
  original: string,
  modified: string,
  rows: DiffRow[],
  hunks: DiffHunk[],
  keep: (index: number) => boolean,
): string {
  const kept = hunks.map((_, i) => keep(i));
  if (kept.every(Boolean)) return modified;
  if (!kept.some(Boolean)) return original;

  const a = splitLines(original);
  const b = splitLines(modified);
  const aEnds = lineEndings(original);
  const bEnds = lineEndings(modified);
  /* Reverted lines adopt the ending `modified` uses throughout, so the result does not mix two. */
  const uniform = new Set(bEnds.filter(Boolean)).size === 1;
  const fallback = bEnds[0] || aEnds[0] || "\n";
  const owner = new Map<DiffRow, number>();
  hunks.forEach((h, i) => h.rows.forEach((r) => owner.set(r, i)));
  const isKept = (r: DiffRow) => {
    const h = owner.get(r);
    return h === undefined || kept[h]!;
  };

  const out: { text: string; end: string }[] = [];
  for (const r of rows) {
    if (r.type === "del") {
      if (!isKept(r)) out.push({ text: a[r.a]!, end: (uniform ? "" : aEnds[r.a]!) || fallback });
    } else if (r.type === "same" || isKept(r)) {
      out.push({ text: b[r.b]!, end: bEnds[r.b]! || fallback });
    }
  }
  const endSource = isKept(rows[rows.length - 1]!) ? modified : original;
  if (out.length && !/[\r\n]$/.test(endSource)) out[out.length - 1]!.end = "";
  return out.map((line) => line.text + line.end).join("");
}
