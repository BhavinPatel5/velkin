import { html, type ChildPart, type TemplateResult } from "lit";
import { AsyncDirective } from "lit/async-directive.js";
import { directive } from "lit/directive.js";
import { isExpressiveMotion } from "./motion.js";
import { canRollDigits, renderDigits, rollDigits } from "./rolling-digits.js";

const HOLDER = "data-rolling-count";

export interface RollingCountOptions {
  /** What is counted: a list that reuses the element for another row then changes at once. */
  id?: string;
  /** `false` shows this change at once, e.g. while the user types. Default `true`. */
  roll?: boolean;
}

class RollingCountDirective extends AsyncDirective {
  private _value: number | undefined;
  private _text = "";
  private _id: string | undefined;
  private _rolling = false;
  private _run = 0;

  override render(_value: number, text: string, _options?: RollingCountOptions): unknown {
    return text;
  }

  override update(
    part: ChildPart,
    [value, text, options = {}]: [number, string, RollingCountOptions?],
  ): unknown {
    const [oldValue, oldText] = [this._value, this._text];
    const same = options.id === this._id;
    this._value = value;
    this._text = text;
    this._id = options.id;
    if (text === oldText && same) return this._rolling ? this._digits(text) : text;
    const parent = part.parentNode as Element;
    this._run += 1;
    this._rolling =
      oldValue !== undefined &&
      value !== oldValue &&
      same &&
      options.roll !== false &&
      parent.nodeType === 1 &&
      canRollDigits(oldText, text) &&
      isExpressiveMotion(parent);
    if (!this._rolling) return text;
    const run = this._run;
    queueMicrotask(() => {
      const holder = parent.querySelector(`:scope > [${HOLDER}]`);
      if (!holder || run !== this._run) return;
      rollDigits(holder, oldText, text, {
        up: value > oldValue!,
        onFinish: () => {
          if (run !== this._run) return;
          this._rolling = false;
          this.setValue(text);
        },
      });
    });
    return this._digits(text);
  }

  protected override disconnected(): void {
    this._run += 1;
  }

  protected override reconnected(): void {
    this._rolling = false;
    this.setValue(this._text);
  }

  private _digits(text: string): TemplateResult {
    return html`<span data-rolling-count data-rolling>${renderDigits(text)}${text}</span>`;
  }
}

/**
 * `RollingText` for hosts with several numbers: `${rollingCount(added, `+${added}`)}`. It has to be
 * the only one in its parent element, and needs `digitStyles`. At rest it is plain text.
 */
export const rollingCount = directive(RollingCountDirective);
