/** Edits config files as text, so that the user's other settings, comments and formatting stay. */

/** Position after white space and comments. */
function skipSpace(text: string, start: number): number {
  return start + /^(?:\s|\/\/[^\n]*|\/\*[\s\S]*?\*\/)*/.exec(text.slice(start))![0].length;
}

/** Position after the string that starts at `start`. */
function skipString(text: string, start: number): number {
  let i = start + 1;
  while (i < text.length && text[i] !== '"') i += text[i] === "\\" ? 2 : 1;
  return i + 1;
}

/** Position after the value that starts at `start`. */
function skipValue(text: string, start: number): number {
  let depth = 0;
  for (let i = start; i < text.length;) {
    const next = skipSpace(text, i);
    if (next > i) {
      if (!depth && i > start) return i;
      i = next;
      continue;
    }
    const char = text[i]!;
    if (char === '"') i = skipString(text, i);
    else if (char === "{" || char === "[") {
      depth++;
      i++;
    } else if (char === "}" || char === "]") {
      if (!depth) return i;
      depth--;
      i++;
    } else if (char === "," && !depth) return i;
    else {
      i++;
      continue;
    }
    if (!depth) return i;
  }
  throw new Error("The file is not valid JSON");
}

type Member = { key: string; start: number; valueStart: number; end: number };

/** The members of the object whose `{` is at `open`. */
function readMembers(text: string, open: number): Member[] {
  const members: Member[] = [];
  if (text[open] !== "{") throw new Error("The file is not valid JSON");
  let i = skipSpace(text, open + 1);
  while (text[i] !== "}") {
    if (text[i] !== '"') throw new Error("The file is not valid JSON");
    const start = i;
    const keyEnd = skipString(text, i);
    const key = JSON.parse(text.slice(start, keyEnd)) as string;
    i = skipSpace(text, keyEnd);
    if (text[i] !== ":") throw new Error("The file is not valid JSON");
    const valueStart = skipSpace(text, i + 1);
    const end = skipValue(text, valueStart);
    members.push({ key, start, valueStart, end });
    i = skipSpace(text, end);
    if (text[i] === ",") i = skipSpace(text, i + 1);
    else if (text[i] !== "}") throw new Error("The file is not valid JSON");
  }
  return members;
}

/** Set or, with `undefined`, remove one member of the object at `open`. */
function setMember(text: string, open: number, key: string, value: unknown, depth: number): string {
  const members = readMembers(text, open);
  const index = members.findIndex((m) => m.key === key);
  const member = members[index];
  const indent = "  ".repeat(depth);
  const json = JSON.stringify(value, null, 2)?.replace(/\n/g, `\n${indent}`);
  if (member) {
    if (json !== undefined) {
      return text.slice(0, member.valueStart) + json + text.slice(member.end);
    }
    const next = members[index + 1];
    if (next) return text.slice(0, member.start) + text.slice(next.start);
    return text.slice(0, members[index - 1]?.end ?? open + 1) + text.slice(member.end);
  }
  if (json === undefined) return text;
  const isEmpty = text[open + 1] === "}";
  const rest = members.length ? "," : isEmpty ? `\n${"  ".repeat(depth - 1)}` : "";
  return `${text.slice(0, open + 1)}\n${indent}${JSON.stringify(key)}: ${json}${rest}${text.slice(open + 1)}`;
}

/** Put `servers` under `root` of a JSON file that may have comments; `undefined` removes one. */
export function mergeJsonServers(
  text: string,
  root: string,
  servers: Record<string, unknown>,
): string {
  let result = text.trim() ? text : "{}\n";
  const open = skipSpace(result, 0);
  const findRoot = () => readMembers(result, open).find((m) => m.key === root);
  if (!findRoot()) result = setMember(result, open, root, {}, 1);
  for (const [key, value] of Object.entries(servers).reverse()) {
    result = setMember(result, findRoot()!.valueStart, key, value, 2);
  }
  return result;
}

/** Put `[mcp_servers.<name>]` tables in a TOML file; `undefined` removes one. */
export function mergeTomlServers(
  text: string,
  servers: Record<string, Record<string, unknown> | undefined>,
): string {
  if (/^\s*mcp_servers\s*[.=]/m.test(text)) {
    throw new Error("mcp_servers is not written as [mcp_servers.name] tables");
  }
  const names = Object.keys(servers);
  let inOwnTable = false;
  let inRootTable = false;
  const kept = text.split(/\r?\n/).filter((line) => {
    const table = /^\s*\[+\s*([^\]]+?)\s*\]/.exec(line)?.[1]?.replace(/["'\s]/g, "");
    if (table !== undefined) {
      inOwnTable = names.some(
        (name) => table === `mcp_servers.${name}` || table.startsWith(`mcp_servers.${name}.`),
      );
      inRootTable = table === "mcp_servers";
    } else if (inRootTable) {
      /* `velkin = { … }` may go on over several lines, so it is not cut out here. */
      const key = /^\s*(?:"([^"]+)"|'([^']+)'|([\w-]+))\s*[.=]/.exec(line);
      const name = key?.[1] ?? key?.[2] ?? key?.[3];
      if (name && names.includes(name)) {
        throw new Error(`mcp_servers.${name} is not written as a [mcp_servers.${name}] table`);
      }
    }
    return !inOwnTable;
  });
  const tables = Object.entries(servers)
    .filter(([, server]) => server)
    .map(([name, server]) =>
      [
        `[mcp_servers.${name}]`,
        /* Texts and lists of texts are written the same way in TOML and JSON. */
        ...Object.entries(server!).map(([key, value]) => `${key} = ${JSON.stringify(value)}`),
      ].join("\n"),
    );
  return `${[kept.join("\n").trim(), ...tables].filter(Boolean).join("\n\n")}\n`;
}
