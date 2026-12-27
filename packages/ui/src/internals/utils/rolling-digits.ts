import { html, type TemplateResult } from "lit";
import { repeat } from "lit/directives/repeat.js";
import {
  bindAnimationFinish,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "./motion.js";

export interface DigitCell {
  /** Stable name: digits by place value from the right, other characters by position. */
  key: string;
  char: string;
  digit: boolean;
}

const DIGIT_RE = /^\p{Nd}$/u;

/** Splits formatted text into cells, so `99` to `100` keeps the ones and tens in place. */
export function digitCells(text: string): DigitCell[] {
  const chars = [...text];
  let digits = chars.filter((c) => DIGIT_RE.test(c)).length;
  return chars.map((char, i) => {
    const digit = DIGIT_RE.test(char);
    if (digit) digits -= 1;
    return { char, digit, key: digit ? `d${digits}` : `s${digits}-${chars.length - i}` };
  });
}

/** One cell per character, hidden from assistive tech: the real text stays beside it. */
export function renderDigits(text: string): TemplateResult {
  return html`<span class="digits" aria-hidden="true"
    >${repeat(
      digitCells(text),
      (c) => c.key,
      (c) => html`<span class="digit" data-key=${c.key}>${c.char}</span>`,
    )}</span
  >`;
}

/**
 * Digits by code point only: joined scripts and text with direction marks cannot be split into
 * cells without changing how they look.
 */
export function canRollDigits(previous: string, next: string): boolean {
  const joined = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Mark}\p{Bidi_Control}]/u;
  const plain = (text: string) => !joined.test(text.replace(/\p{Nd}/gu, ""));
  return /\p{Nd}/u.test(previous) && /\p{Nd}/u.test(next) && plain(previous) && plain(next);
}

/**
 * Numbers that read the same in both page directions. Others are put in another order on
 * right-to-left pages ("2 of 3", "+5"; but not "2m 57s"), which cells cannot follow.
 */
const SAME_ORDER_RE =
  /^(?:[\p{Nd}\p{L}]*\p{L} )*\p{Sc}?[\p{Nd}\p{L}]+(?:[.,:/\u00a0\u202f]\p{Nd}+)*[\p{L}%\u066a]*\p{Sc}?$/u;

/** Lays the cells over the text on right-to-left lines; `false` when they cannot match it. */
function fitDirection(root: ParentNode, texts: string[]): boolean {
  const strip = root.querySelector<HTMLElement>(".digits");
  const line = strip?.parentElement;
  if (!strip || !line || getComputedStyle(line).direction !== "rtl") return true;
  /* Measured: with `unicode-bidi: plaintext` the line can still run left to right. */
  const range = strip.ownerDocument.createRange();
  range.setStartAfter(strip);
  range.setEndAfter(line.lastChild!);
  const text = range.getBoundingClientRect?.();
  if (!text || strip.getBoundingClientRect().left <= text.left + 0.5) return true;
  /* The strip has no width: here the text lies before it, not after. */
  strip.style.justifyContent = "flex-end";
  return texts.every((t) => SAME_ORDER_RE.test(t));
}

export interface RollDigitsOptions {
  /** Roll up (the number grew) or down. Default `true`. */
  up?: boolean;
  /** Runs once when the digits rest; not when another roll takes over. */
  onFinish?: () => void;
}

/**
 * Call after `renderDigits` has painted `next`: rolls only the digits that differ from `previous`.
 * A digit that is still rolling carries on from where it is.
 */
export function rollDigits(
  root: ParentNode,
  previous: string,
  next: string,
  options: RollDigitsOptions = {},
): void {
  const before = new Map(digitCells(previous).map((c) => [c.key, c]));
  const after = new Map(digitCells(next).map((c) => [c.key, c]));
  const sign = options.up === false ? -1 : 1;
  let last: { animation: Animation; duration: number } | undefined;
  const rolls = !prefersReducedMotion() && fitDirection(root, [previous, next]);
  for (const el of rolls ? root.querySelectorAll<HTMLElement>(".digit") : []) {
    const key = el.dataset["key"] ?? "";
    const old = before.get(key);
    const char = after.get(key);
    if (!char?.digit || old?.char === char.char || typeof el.animate !== "function") continue;
    const running = el.getAnimations?.() ?? [];
    const live = running.length ? new DOMMatrixReadOnly(getComputedStyle(el).transform).f : 0;
    for (const ghost of el.querySelectorAll("[data-roll]")) ghost.remove();
    for (const a of running) a.cancel();
    const timing = {
      duration: readMotionDurationMs(el, "slow"),
      easing: readMotionEasing(el, "enter"),
    };
    /* The cell rolls in; the ghost sits one line away, so both move as one strip. */
    const animation = el.animate(
      [{ transform: `translateY(calc(${sign * 100}% + ${live}px))` }, { transform: "none" }],
      timing,
    );
    last = { animation, duration: timing.duration };
    if (!old) continue;
    const ghost = el.ownerDocument.createElement("span");
    ghost.dataset["roll"] = "";
    ghost.textContent = old.char;
    Object.assign(ghost.style, {
      position: "absolute",
      insetInline: "0",
      top: `${-sign * 100}%`,
      textAlign: "center",
    });
    el.append(ghost);
    const fade = ghost.animate([{ opacity: 1 }, { opacity: 0 }], timing);
    bindAnimationFinish(fade, timing.duration, () => ghost.remove());
  }
  if (last) bindAnimationFinish(last.animation, last.duration, options.onFinish);
  else if (options.onFinish) queueMicrotask(options.onFinish);
}
