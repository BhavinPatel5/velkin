import { css, html, unsafeCSS, type CSSResult, type TemplateResult } from "lit";

/** Bars of a waveform: `--l` is the level (never below `min`), `--i` the position when asked for. */
export function renderWaveBars(
  levels: readonly number[],
  min: number,
  indexed = false,
): TemplateResult[] {
  return levels.map(
    (level, i) =>
      html`<span
        style=${`--l: ${Math.max(min, level).toFixed(3)}${indexed ? `; --i: ${i}` : ""}`}
      ></span>`,
  );
}

/** Row of round bars spread over `container`. The host turns `--l` into a height. */
export function waveBars(container: string): CSSResult {
  const box = unsafeCSS(container);
  return css`
    ${box} {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--wave-bar-gap, 2px);
    }

    ${box} > span {
      flex: 0 1 var(--wave-bar-size, 3px);
      min-inline-size: 2px;
      border-radius: var(--vu-radius-full);
      background: var(--wave-bar-color, var(--vu-color-foreground));
    }
  `;
}
