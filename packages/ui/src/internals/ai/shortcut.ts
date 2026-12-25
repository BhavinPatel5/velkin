import { msg } from "../utils/localize.js";

/** True where the primary modifier is the command key (⌘) rather than Control. */
export function usesCommandKey(): boolean {
  if (typeof navigator === "undefined") return false;
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform || nav.platform || "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}

type KeyInfo = { glyph: string; name: string; text: boolean };

/**
 * Display glyph and spoken name for one key token (`mod`, `shift`, `enter`, `k`, …). Platforms
 * with a command key show modifier symbols; others spell modifiers out, as their menus do.
 */
export function describeKey(token: string, commandKey = usesCommandKey()): KeyInfo {
  const t = token.trim().toLowerCase();
  switch (t) {
    case "mod":
      return commandKey
        ? { glyph: "⌘", name: msg("Command", { desc: "Key name: command key." }), text: false }
        : { glyph: "Ctrl", name: msg("Control", { desc: "Key name: control key." }), text: true };
    case "ctrl":
    case "control":
      return commandKey
        ? { glyph: "⌃", name: msg("Control", { desc: "Key name: control key." }), text: false }
        : { glyph: "Ctrl", name: msg("Control", { desc: "Key name: control key." }), text: true };
    case "cmd":
    case "meta":
      return commandKey
        ? { glyph: "⌘", name: msg("Command", { desc: "Key name: command key." }), text: false }
        : { glyph: "Meta", name: msg("Meta", { desc: "Key name: system meta key." }), text: true };
    case "alt":
    case "option":
      return commandKey
        ? { glyph: "⌥", name: msg("Option", { desc: "Key name: option key." }), text: false }
        : { glyph: "Alt", name: msg("Alt", { desc: "Key name: alt key." }), text: true };
    case "shift":
      return commandKey
        ? { glyph: "⇧", name: msg("Shift", { desc: "Key name: shift." }), text: false }
        : { glyph: "Shift", name: msg("Shift", { desc: "Key name: shift." }), text: true };
    case "enter":
    case "return":
      return commandKey
        ? { glyph: "↵", name: msg("Enter", { desc: "Key name: enter." }), text: false }
        : { glyph: "Enter", name: msg("Enter", { desc: "Key name: enter." }), text: true };
    case "esc":
    case "escape":
      return { glyph: "Esc", name: msg("Escape", { desc: "Key name: escape." }), text: true };
    case "tab":
      return commandKey
        ? { glyph: "⇥", name: msg("Tab", { desc: "Key name: tab." }), text: false }
        : { glyph: "Tab", name: msg("Tab", { desc: "Key name: tab." }), text: true };
    case "backspace":
      return commandKey
        ? { glyph: "⌫", name: msg("Backspace", { desc: "Key name: backspace." }), text: false }
        : {
            glyph: "Backspace",
            name: msg("Backspace", { desc: "Key name: backspace." }),
            text: true,
          };
    case "delete":
    case "del":
      return { glyph: "Del", name: msg("Delete", { desc: "Key name: delete." }), text: true };
    case "space":
      return { glyph: "Space", name: msg("Space", { desc: "Key name: space bar." }), text: true };
    case "up":
    case "arrowup":
      return { glyph: "↑", name: msg("Up arrow", { desc: "Key name." }), text: false };
    case "down":
    case "arrowdown":
      return { glyph: "↓", name: msg("Down arrow", { desc: "Key name." }), text: false };
    case "left":
    case "arrowleft":
      return { glyph: "←", name: msg("Left arrow", { desc: "Key name." }), text: false };
    case "right":
    case "arrowright":
      return { glyph: "→", name: msg("Right arrow", { desc: "Key name." }), text: false };
    default: {
      const glyph = t.length === 1 ? t.toUpperCase() : t.charAt(0).toUpperCase() + t.slice(1);
      return { glyph, name: glyph, text: true };
    }
  }
}

/** Splits "mod+k" / "mod+k mod+s" (a sequence) into chords of key tokens. */
export function parseShortcut(shortcut: string): string[][] {
  return shortcut
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((chord) => chord.split(/\+(?!$)/).filter(Boolean));
}

/** Short display text for a shortcut, for tooltips: "⌘↩" with a command key, else "Ctrl+Enter". */
export function describeShortcut(shortcut: string, commandKey = usesCommandKey()): string {
  return parseShortcut(shortcut)
    .map((chord) => chord.map((k) => describeKey(k, commandKey).glyph).join(commandKey ? "" : "+"))
    .join(" ");
}

/** True when a keydown matches a single-chord shortcut such as "mod+k" or "shift+enter". */
export function matchesShortcut(
  e: KeyboardEvent,
  shortcut: string,
  commandKey = usesCommandKey(),
): boolean {
  const chord = parseShortcut(shortcut)[0];
  if (!chord?.length) return false;
  const want = { meta: false, ctrl: false, alt: false, shift: false };
  let key = "";
  for (const raw of chord) {
    const t = raw.toLowerCase();
    if (t === "mod") want[commandKey ? "meta" : "ctrl"] = true;
    else if (t === "cmd" || t === "meta") want.meta = true;
    else if (t === "ctrl" || t === "control") want.ctrl = true;
    else if (t === "alt" || t === "option") want.alt = true;
    else if (t === "shift") want.shift = true;
    else key = t === "esc" ? "escape" : t;
  }
  return (
    e.metaKey === want.meta &&
    e.ctrlKey === want.ctrl &&
    e.altKey === want.alt &&
    e.shiftKey === want.shift &&
    e.key.toLowerCase() === key
  );
}
