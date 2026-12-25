import type { IconifyAlias, IconifyIcon, IconifySetData } from "../icon.types.js";

/** Names from `name` through its alias parents, ending at a real icon; null when unresolved. */
export function iconAliasChain(set: IconifySetData, name: string): string[] | null {
  const chain: string[] = [];
  let current: string | undefined = name;
  while (current && !chain.includes(current)) {
    chain.push(current);
    if (set.icons?.[current]) return chain;
    current = set.aliases?.[current]?.parent;
  }
  return null;
}

/** Applies an alias on top of its parent: box values override, rotation and flips add up. */
function applyAlias(parent: IconifyIcon, alias: IconifyAlias): IconifyIcon {
  const { parent: _parent, ...overrides } = alias;
  return {
    ...parent,
    ...overrides,
    rotate: ((parent.rotate ?? 0) + (alias.rotate ?? 0)) % 4,
    hFlip: !parent.hFlip !== !alias.hFlip,
    vFlip: !parent.vFlip !== !alias.vFlip,
  };
}

/** Icon data for `name`, following aliases; null when the set does not hold it. */
export function resolveSetIcon(set: IconifySetData, name: string): IconifyIcon | null {
  const chain = iconAliasChain(set, name);
  if (!chain) return null;
  const icon = set.icons![chain.pop()!]!;
  return chain.reduceRight((acc, alias) => applyAlias(acc, set.aliases![alias]!), icon);
}

/** Bakes the icon's own flips / quarter turns into the body and view box (Iconify semantics). */
export function transformIconBody(
  icon: IconifyIcon,
  box: [number, number, number, number],
): { body: string; viewBox: string } {
  const body = icon.body ?? "";
  let [left, top, width, height] = box;
  const { hFlip, vFlip } = icon;
  let turns = Math.trunc(Number(icon.rotate)) || 0;
  const transforms: string[] = [];

  if (hFlip && vFlip) {
    turns += 2;
  } else if (hFlip) {
    transforms.push(`translate(${width + left} ${0 - top})`, "scale(-1 1)");
    left = top = 0;
  } else if (vFlip) {
    transforms.push(`translate(${0 - left} ${height + top})`, "scale(1 -1)");
    left = top = 0;
  }

  turns = ((turns % 4) + 4) % 4;
  if (turns === 1) {
    const c = height / 2 + top;
    transforms.unshift(`rotate(90 ${c} ${c})`);
  } else if (turns === 2) {
    transforms.unshift(`rotate(180 ${width / 2 + left} ${height / 2 + top})`);
  } else if (turns === 3) {
    const c = width / 2 + left;
    transforms.unshift(`rotate(-90 ${c} ${c})`);
  }
  if (turns % 2) {
    [left, top] = [top, left];
    [width, height] = [height, width];
  }

  return {
    body: transforms.length ? `<g transform="${transforms.join(" ")}">${body}</g>` : body,
    viewBox: `${left} ${top} ${width} ${height}`,
  };
}
