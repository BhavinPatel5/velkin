import { css, unsafeCSS } from "lit";

export const stepsVerticalPanelStyles = css`
  .v-panel {
    display: grid;
    grid-template-rows: 0fr;
    opacity: 0;
    overflow: hidden;
    transition:
      grid-template-rows var(--steps-anim-ms, var(--vu-duration-normal))
        var(--steps-anim-ease, var(--vu-ease-out-cubic)),
      opacity var(--steps-anim-ms, var(--vu-duration-normal))
        var(--steps-anim-ease, var(--vu-ease-out-cubic));
  }

  .v-panel.is-open {
    grid-template-rows: 1fr;
    opacity: 1;
  }

  .v-inner {
    min-height: 0;
    overflow: hidden;
    display: grid;
    grid-template-rows: 1fr;
    block-size: 100%;
    box-sizing: border-box;
    margin-inline-start: var(--steps-content-inset);
    border-inline-start: none;
    transition: border-color var(--steps-anim-ms, var(--vu-duration-normal))
      var(--steps-anim-ease, var(--vu-ease-out-cubic));
  }

  .v-panel.is-open .v-inner {
    overflow: visible;
  }

  .v-content {
    box-sizing: border-box;
    min-block-size: 0;
    block-size: 100%;
    align-self: stretch;
    padding-block-start: var(--vu-space-2-5);
    padding-inline-start: var(--steps-content-pad-inline, var(--vu-space-3));
    padding-block-end: 0;
    padding-inline-end: 0;
  }

  .panel-body {
    padding-block-start: var(--vu-space-1);
  }

  @media (prefers-reduced-motion: reduce) {
    .v-panel {
      transition-duration: var(--vu-duration-instant);
    }
  }

  @media (prefers-contrast: more) {
    .v-inner {
      border-inline-start-width: calc(var(--steps-rail-width) + var(--vu-border-width));
    }
  }

  @media (forced-colors: active) {
    .v-inner {
      border-inline-start-color: CanvasText;
    }
  }
`;

function notLast(item: string): string {
  return item.includes(":host")
    ? ':host([orientation="vertical"]:not([last]))'
    : `${item}:not(.last)`;
}

function isLast(item: string): string {
  return item.includes(":host") ? ':host([orientation="vertical"][last])' : `${item}.last`;
}

export const stepsVerticalPanelBorderStyles = (item: string) => css`
  ${unsafeCSS(`${notLast(item)} .v-panel:not(.is-open) .v-inner`)} {
    border-inline-start: var(--steps-rail-width) dashed var(--vu-color-muted);
    opacity: var(--vu-opacity-disabled-control);
  }

  ${unsafeCSS(`${notLast(item)} .v-panel.is-open .v-inner`)} {
    border-inline-start: var(--steps-rail-width) solid var(--vu-color-accent);
  }

  ${unsafeCSS(`${isLast(item)} .v-inner`)} {
    border-inline-start: none !important;
  }
`;

export const stepsVerticalRailStyles = (item: string) => {
  const completedRail = item.includes(":host")
    ? ':host([orientation="vertical"][completed]:not([last]))::after'
    : `${item}.completed:not(.last)::after`;

  return css`
    :host(:not([orientation="vertical"]))::after {
      content: none;
      display: none;
    }

    ${unsafeCSS(`${notLast(item)}::before`)},
    ${unsafeCSS(`${notLast(item)}::after`)} {
      content: "";
      position: absolute;
      inset-inline-start: var(--steps-node-center);
      margin-inline-start: calc(var(--steps-rail-width) / -2);
      top: var(--steps-rail-top);
      bottom: calc(-1 * var(--steps-gap, var(--vu-space-3)));
      width: var(--steps-rail-width);
      background: var(--steps-connector-color, var(--vu-color-separator));
      z-index: 0;
    }

    /* The accent line lies over the rail and fills it once the step is done; it drains faster. */
    ${unsafeCSS(`${notLast(item)}::after`)} {
      background: var(--vu-color-accent);
      transform-origin: top;
      transform: scaleY(0);
      transition: transform var(--vu-duration-exit) var(--steps-anim-ease, var(--vu-ease-out-cubic));
    }

    ${unsafeCSS(completedRail)} {
      transform: scaleY(1);
      transition-duration: var(--steps-anim-ms, var(--vu-duration-normal));
    }

    @media (prefers-reduced-motion: reduce) {
      ${unsafeCSS(`${notLast(item)}::after`)}, ${unsafeCSS(completedRail)} {
        transition-duration: var(--vu-duration-instant);
      }
    }

    ${unsafeCSS(`${isLast(item)}::after`)} {
      content: none;
      display: none;
    }

    :host([orientation="vertical"]) .v-rail {
      position: absolute;
      inset-inline-start: var(--steps-node-center);
      margin-inline-start: calc(var(--steps-rail-width) / -2);
      top: var(--steps-rail-top);
      bottom: calc(-1 * var(--steps-gap, var(--vu-space-3)));
      width: var(--steps-rail-width);
      background: var(--steps-connector-color, var(--vu-color-separator));
      z-index: 0;
      pointer-events: none;
    }

    :host([orientation="vertical"][last]) .v-inner {
      border-inline-start: none;
    }

    :host([orientation="vertical"][last]) .v-rail,
    :host(:not([orientation="vertical"])) .v-rail {
      display: none;
    }

    .v-header .node {
      position: relative;
      z-index: 1;
    }
  `;
};
