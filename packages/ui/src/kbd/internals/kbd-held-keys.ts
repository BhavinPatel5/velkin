import { usesCommandKey } from "../../internals/ai/shortcut.js";
import { readMotionDurationMs } from "../../internals/utils/motion.js";

type HeldKey = { key: string; code: string };

/** `event.key` for the names a shortcut can use; other names are the key itself ("F5", "Home"). */
const KEY_NAMES: Record<string, string> = {
  cmd: "meta",
  ctrl: "control",
  option: "alt",
  return: "enter",
  esc: "escape",
  del: "delete",
  space: " ",
  up: "arrowup",
  down: "arrowdown",
  left: "arrowleft",
  right: "arrowright",
};

/** The modifiers, with the flag every key event carries for them. */
const MODIFIERS = {
  Meta: "metaKey",
  Control: "ctrlKey",
  Alt: "altKey",
  Shift: "shiftKey",
} as const;

/** True when `token` of a shortcut (`mod`, `k`, `enter`) is one of the held keys. */
export function isKeyHeld(
  token: string,
  held: Iterable<HeldKey>,
  commandKey = usesCommandKey(),
): boolean {
  const name = token.toLowerCase();
  const wanted = name === "mod" ? (commandKey ? "meta" : "control") : (KEY_NAMES[name] ?? name);
  for (const { key, code } of held) {
    const typed = key.toLowerCase();
    if (typed === wanted) return true;
    /* Shift and Option type another character ("!", "å"), and some layouts another script. What a
       key types comes first: on a French keyboard the key in the place of Q is A. */
    const typesOther = typed === "dead" || (typed.length === 1 && !/[a-z0-9]/.test(typed));
    if (typesOther && (code === `Key${wanted.toUpperCase()}` || code === `Digit${wanted}`)) {
      return true;
    }
  }
  return false;
}

/** Follows the keys that are held down anywhere on the page, without ever using them up. */
export class HeldKeys {
  private readonly _held = new Map<string, HeldKey>();
  private _on = false;
  private _lift: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly _onChange: () => void) {}

  get held(): Iterable<HeldKey> {
    return this._held.values();
  }

  listen(on: boolean): void {
    if (on === this._on) return;
    this._on = on;
    const method = on ? "addEventListener" : "removeEventListener";
    window[method]("keydown", this._onKey as EventListener, true);
    window[method]("keyup", this._onKey as EventListener, true);
    window[method]("blur", this._release);
    if (!on) this._release();
  }

  /** Another window has the keyboard now, so the end of these presses is not reported here. */
  private _release = (): void => {
    clearTimeout(this._lift);
    if (!this._held.size) return;
    this._held.clear();
    this._onChange();
  };

  private _onKey = (event: KeyboardEvent): void => {
    /* Autofill sends key events without a key. */
    if (!event.key) return;
    const id = event.code || event.key.toLowerCase();
    if (event.type === "keyup") {
      this._held.delete(id);
      if (event.key === "Meta") this._liftKeys();
    } else if (!event.repeat) {
      this._held.set(id, { key: event.key, code: event.code });
      /* macOS does not report the end of a key pressed with Command, and Caps Lock reports it only
         when it is turned off: these caps come up by themselves. */
      if (event.key === "CapsLock" || (event.metaKey && !(event.key in MODIFIERS))) {
        clearTimeout(this._lift);
        this._lift = setTimeout(() => {
          this._liftKeys();
          this._onChange();
        }, readMotionDurationMs("moment"));
      }
    }
    /* The end of a modifier can go to the system, for example with a screenshot shortcut. */
    for (const [other, { key }] of this._held) {
      const flag = MODIFIERS[key as keyof typeof MODIFIERS];
      if (flag && key !== event.key && !event[flag]) this._held.delete(other);
    }
    this._onChange();
  };

  private _liftKeys(): void {
    for (const [id, { key }] of this._held) if (!(key in MODIFIERS)) this._held.delete(id);
  }
}
