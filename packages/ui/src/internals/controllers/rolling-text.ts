import {
  nothing,
  type ReactiveController,
  type ReactiveControllerHost,
  type TemplateResult,
} from "lit";
import { isExpressiveMotion } from "../utils/motion.js";
import { canRollDigits, renderDigits, rollDigits } from "../utils/rolling-digits.js";

/** Compares numbers as written, e.g. "$1,200" and "$980": more digits, then larger ones. */
function writtenUp(previous: string, next: string): boolean {
  const [a, b] = [previous, next].map((t) => t.replace(/\P{Nd}/gu, "").replace(/^0+/, ""));
  return a!.length === b!.length ? b! > a! : b!.length > a!.length;
}

/**
 * Rolls the digits of a text that changed, in expressive themes; calm ones change at once. The
 * text itself is never split, so it is read, selected and copied as usual.
 *
 * ```ts
 * const digits = this._roll.render(text, value); // before the template, on every render
 * html`<span ?data-rolling=${this._roll.active}>${digits}${text}</span>`;
 * ```
 */
export class RollingText implements ReactiveController {
  /** The digits are rolling and stand in for the text. */
  active = false;

  private _text = "";
  private _value: number | undefined;
  private _from: string | null = null;
  private _up = true;
  private _run = 0;

  constructor(private readonly host: ReactiveControllerHost & Element) {
    host.addController(this);
  }

  /**
   * Cells for the running roll. With `value`, a new format or language of one number stays still;
   * `roll: false` shows this change at once (typing, arrow keys).
   */
  render(text: string, value?: number, roll = true): TemplateResult | typeof nothing {
    const previous = this._text;
    const changed = text !== previous && (value === undefined || value !== this._value);
    if (roll && changed && canRollDigits(previous, text) && isExpressiveMotion(this.host)) {
      this._from = previous;
      this._up =
        value !== undefined && this._value !== undefined
          ? value > this._value
          : writtenUp(previous, text);
      this.active = true;
    } else if (text !== previous) {
      this.active = false;
    }
    this._text = text;
    this._value = value;
    return this.active ? renderDigits(text) : nothing;
  }

  hostUpdated(): void {
    const from = this._from;
    if (from === null) return;
    this._from = null;
    const root = (this.host as Element & { renderRoot?: ParentNode }).renderRoot;
    if (!root) return;
    const run = ++this._run;
    rollDigits(root, from, this._text, {
      up: this._up,
      onFinish: () => {
        if (run !== this._run) return;
        this.active = false;
        this.host.requestUpdate();
      },
    });
  }

  hostDisconnected(): void {
    this._run += 1;
    this.active = false;
    this._text = "";
  }
}
