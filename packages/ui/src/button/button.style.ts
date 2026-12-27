import { css } from "lit";
import { controlSizeMetricsTokens } from "../internals/styles/control-size-metrics.css.js";
import { drawnMarkStyles } from "../internals/styles/drawn-mark.css.js";
import { pressFeedback, pressFeedbackTokens } from "../internals/styles/press-feedback.css.js";

/** Red channels of `color="danger"`, also worn by `status="error"`. */
const dangerPalette = css`
  --btn-strong: var(--vu-color-danger);
  --btn-strong-fg: var(--vu-color-danger-foreground);
  --btn-strong-hover: color-mix(
    in oklab,
    var(--vu-color-danger) 92%,
    var(--vu-color-foreground) 8%
  );
  --btn-soft: var(--vu-color-danger-soft);
  --btn-soft-fg: var(--vu-color-danger-soft-foreground);
  --btn-soft-hover: var(--vu-color-danger-soft-hover);
  --btn-edge: var(--vu-color-danger);
`;

export const buttonStyles = css`
  ${controlSizeMetricsTokens}
  ${pressFeedbackTokens}
  ${drawnMarkStyles}

  :host {
    display: inline-flex;
    box-sizing: border-box;
    /* A long label is cut inside the container instead of running past it. */
    max-inline-size: 100%;
    line-height: var(--vu-line-height-none);
    font-family: var(--vu-font-sans);
    vertical-align: middle;

    /* Intent channels — overridden by [color='*'] selectors below.
       'strong' is the fill used by [variant='solid']; 'strong-fg' is its paired text colour.
       'soft' / 'soft-fg' / 'soft-hover' drive [variant='soft'] and hover fills for ghost.
       'edge' is the border for outline.
       Neutral solid is one step stronger than neutral soft (surface-secondary) so the
       solid / soft hierarchy survives with the default intent. */
    --btn-strong: var(--vu-color-default-strong);
    --btn-strong-fg: var(--vu-color-default-foreground);
    --btn-strong-hover: var(--vu-color-default-strong-hover);
    /* Gray style: translucent neutral fill (fill scale) so it reads on the grey page,
       on white cards and on glass alike. */
    --btn-soft: var(--vu-color-fill);
    --btn-soft-fg: var(--vu-color-foreground);
    --btn-soft-hover: color-mix(in oklab, var(--vu-color-foreground) 16%, transparent);
    --btn-edge: var(--vu-color-control-border);
    /* Hairline between attached solid / soft members of a vu-button-group. */
    --btn-seam: color-mix(in oklab, currentColor 22%, transparent);

    /* Size metrics — from controlSizeMetricsTokens (Role A). One height per size: 28 / 34 / 44. */
    --btn-py: var(--vu-csm-action-py);
    --btn-px: var(--vu-csm-action-px);
    /* Icon↔label gap 6 at every size. */
    --btn-gap: var(--vu-space-1-5);
    --btn-min-block-size: var(--vu-csm-action-min-block-size);
    --btn-font-size: var(--vu-csm-action-font-size);
    --btn-icon-size: var(--vu-csm-action-icon-size);
    --btn-spinner-size: var(--vu-csm-action-spinner-size);

    /* Radius — capsule by default; radius="md" opts into a rounded rectangle, capped
       at 37.5% of the height so a short button never half-reads as a pill. */
    --btn-radius: var(--vu-control-radius-full);
    --btn-radius-max: var(--vu-radius-full);
  }

  /* Horizontal inset never below 12 (the shared Role A sm inset is 10). */
  :host([size="sm"]) {
    --btn-px: var(--vu-space-3);
  }

  :host([disabled]),
  :host(:disabled) {
    cursor: not-allowed;
  }
  :host([block]) {
    display: flex;
    inline-size: 100%;
  }

  /* Icon-only square hit target. [icononly] = prop; [data-icononly] = inferred. */
  :host([icononly]:not([block])),
  :host([data-icononly]:not([block])) {
    inline-size: var(--btn-min-block-size);
    max-inline-size: none;
    block-size: var(--btn-min-block-size);
  }
  :host([icononly]:not([block])) [part="base"],
  :host([data-icononly]:not([block])) [part="base"] {
    aspect-ratio: 1;
    inline-size: 100%;
    block-size: 100%;
    padding-inline: var(--btn-py);
  }
  :host([icononly][variant="outline"]:not([block])) [part="base"],
  :host([data-icononly][variant="outline"]:not([block])) [part="base"] {
    padding-inline: calc(var(--btn-py) - var(--vu-border-width));
  }

  /* Intent palettes — only re-pin the channel vars; never touch sizing. */
  :host([color="primary"]) {
    --btn-strong: var(--vu-color-accent);
    --btn-strong-fg: var(--vu-color-accent-foreground);
    --btn-strong-hover: color-mix(
      in oklab,
      var(--vu-color-accent) 92%,
      var(--vu-color-foreground) 8%
    );
    --btn-soft: var(--vu-color-accent-soft);
    --btn-soft-fg: var(--vu-color-accent-soft-foreground);
    --btn-soft-hover: var(--vu-color-accent-soft-hover);
    --btn-edge: var(--vu-color-accent);
  }
  :host([color="danger"]) {
    ${dangerPalette}
  }

  [part="mark"] {
    display: inline-flex;
    flex: none;
    font-size: var(--btn-icon-size);
  }

  :host([radius="md"]) {
    --btn-radius: var(--vu-control-radius-md);
    --btn-radius-max: calc(var(--btn-min-block-size) * 0.375);
  }
  :host([radius="full"]) {
    --btn-radius: var(--vu-radius-full);
    --btn-radius-max: var(--vu-radius-full);
  }

  /* The native button — variant-neutral surface; per-variant rules paint the channels.
     Height is authoritative (block-size from the action token, padding-block 0). */
  [part="base"] {
    position: relative;
    display: inline-flex;
    inline-size: 100%;
    min-inline-size: 0;
    align-items: center;
    justify-content: center;
    gap: var(--btn-gap);
    box-sizing: border-box;
    block-size: var(--btn-min-block-size);
    min-block-size: var(--btn-min-block-size);
    padding-block: 0;
    padding-inline: var(--btn-px);
    margin: 0;
    border: 0 solid transparent;
    border-radius: min(var(--btn-radius), var(--btn-radius-max));
    background: var(--btn-strong);
    color: var(--btn-strong-fg);
    font: inherit;
    font-family: var(--vu-font-sans);
    font-size: var(--btn-font-size);
    font-weight: var(--vu-font-weight-semibold);
    line-height: var(--vu-line-height-none);
    letter-spacing: var(--vu-tracking-body);
    text-align: center;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    transition:
      background-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      border-color var(--vu-duration-normal) var(--vu-ease-out-cubic),
      box-shadow var(--vu-duration-normal) var(--vu-ease-out-cubic),
      var(--press-transition);
  }

  /* Variant treatments — pick which channels become bg / fg / border. */
  :host([variant="solid"]) [part="base"] {
    background: var(--btn-strong);
    color: var(--btn-strong-fg);
  }
  :host([variant="soft"]) [part="base"] {
    background: var(--btn-soft);
    color: var(--btn-soft-fg);
  }
  :host([variant="outline"]) [part="base"] {
    background: transparent;
    color: var(--btn-soft-fg);
    border: var(--vu-border-width) solid var(--btn-edge);
    /* Compensate for the border so the label sits where solid / soft put it. */
    padding-inline: calc(var(--btn-px) - var(--vu-border-width));
  }
  :host([variant="ghost"]) [part="base"] {
    background: transparent;
    color: var(--btn-soft-fg);
  }
  /* Default intent on transparent shells — page foreground + neutral edge. */
  :host([variant="outline"]:not([color]):not([color="primary"]):not([color="danger"])),
  :host([variant="outline"][color="default"]),
  :host([variant="ghost"]:not([color]):not([color="primary"]):not([color="danger"])),
  :host([variant="ghost"][color="default"]) {
    --btn-strong: var(--vu-color-foreground);
    --btn-soft-fg: var(--vu-color-foreground);
    --btn-edge: var(--vu-color-control-border);
  }
  :host([variant="outline"]:not([color]):not([color="primary"]):not([color="danger"]))
    [part="base"],
  :host([variant="outline"][color="default"]) [part="base"] {
    background: transparent;
  }

  /* Outcome: a tick or cross in place of the start icon, on the matching palette. Placed and
     weighted to win over the neutral outline / ghost rules. */
  :host([status="success"][variant]:is([color], :not([color])):not([loading])) {
    --btn-strong: var(--vu-color-success);
    --btn-strong-fg: var(--vu-color-success-foreground);
    --btn-strong-hover: var(--vu-color-success-hover);
    --btn-soft: var(--vu-color-success-soft);
    --btn-soft-fg: var(--vu-color-success-soft-foreground);
    --btn-soft-hover: var(--vu-color-success-soft-hover);
    --btn-edge: var(--vu-color-success);
  }
  :host([status="error"][variant]:is([color], :not([color])):not([loading])) {
    ${dangerPalette}
  }
  :host(:is([status="success"], [status="error"]):not([loading])) [part="start"],
  :host(:is([status="success"], [status="error"]):not([loading]):is([icononly], [data-icononly]))
    :is([part="label"], [part="end"]) {
    display: none;
  }

  /* Hover — gated for hover-capable devices so touch devices don't keep the tone after a tap. */
  @media (hover: hover) {
    :host([variant="solid"]:not([disabled]):not([loading]):not([pressed])) [part="base"]:hover {
      background: var(--btn-strong-hover);
    }
    :host([variant="soft"]:not([disabled]):not([loading]):not([pressed])) [part="base"]:hover {
      background: var(--btn-soft-hover);
    }
    :host([variant="outline"]:not([disabled]):not([loading]):not([pressed])) [part="base"]:hover {
      background: color-mix(in oklab, var(--btn-strong) 16%, transparent);
      color: var(--btn-soft-fg);
    }
    :host(
        [variant="outline"]:not([color]):not([color="primary"]):not([color="danger"]):not(
            [disabled]
          ):not([loading]):not([pressed])
      )
      [part="base"]:hover,
    :host([variant="outline"][color="default"]:not([disabled]):not([loading]):not([pressed]))
      [part="base"]:hover {
      background: var(--vu-color-surface-hover);
      color: var(--vu-color-foreground);
    }
    :host([variant="ghost"]:not([disabled]):not([loading]):not([pressed])) [part="base"]:hover {
      background: var(--btn-soft);
      color: var(--btn-soft-fg);
    }
    /* Pressed + hover: one recipe — the shared active tint layered over the pressed fill. */
    :host([variant="solid"][pressed]:not([disabled]):not([loading])) [part="base"]:hover {
      background:
        linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint)),
        var(--btn-strong-hover);
    }
    :host([variant="soft"][pressed]:not([disabled]):not([loading])) [part="base"]:hover,
    :host([variant="ghost"][pressed]:not([disabled]):not([loading])) [part="base"]:hover {
      background:
        linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint)),
        var(--btn-soft-hover);
      color: var(--btn-soft-fg);
    }
    :host([variant="outline"][pressed]:not([disabled]):not([loading])) [part="base"]:hover {
      background:
        linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint)),
        color-mix(in oklab, var(--btn-strong) 24%, transparent);
      color: var(--btn-soft-fg);
    }
    :host(
        [variant="outline"]:not([color]):not([color="primary"]):not([color="danger"])[pressed]:not(
            [disabled]
          ):not([loading])
      )
      [part="base"]:hover,
    :host([variant="outline"][color="default"][pressed]:not([disabled]):not([loading]))
      [part="base"]:hover {
      background:
        linear-gradient(var(--vu-color-active-tint), var(--vu-color-active-tint)),
        var(--vu-color-surface-active);
      color: var(--vu-color-foreground);
    }
  }

  /* Press — rule-71 budget (scale .97 + 1px nudge, fast) from the shared press module. */
  ${pressFeedback('[part="base"]', {
    mode: "scale",
    transition: false,
    inert: ':host([disabled]) [part="base"], :host([loading]) [part="base"]',
  })}

  /* Pressed (a.k.a. active / selected) — drives toggle buttons and the
     selected radio inside <vu-button-group>. Visual goal: the button reads as
     'recessed' so it's distinguishable from hover (which is transient).
     Disabled is intentionally NOT excluded — a disabled selected radio still
     needs to LOOK selected (matches native 'input type=radio checked disabled');
     the [disabled] opacity rule below dims the whole pressed visual uniformly.
     Loading IS excluded because the spinner replaces the button content — a
     pressed background under a spinner is noise. */
  :host([variant="solid"][pressed]:not([loading])) [part="base"] {
    background: var(--btn-strong-hover);
    box-shadow: var(--vu-shadow-inset-pressed);
  }
  /* Pressed recess must not replace the focus ring — layer both. */
  :host([variant="solid"][pressed]:not([loading])) [part="base"]:focus-visible {
    box-shadow: var(--vu-shadow-inset-pressed), var(--vu-focus-ring);
  }
  :host([variant="soft"][pressed]:not([loading])) [part="base"],
  :host([variant="ghost"][pressed]:not([loading])) [part="base"] {
    background: var(--btn-soft-hover);
    color: var(--btn-soft-fg);
  }
  /* Neutral soft/ghost pressed — soft-hover blends into surface-secondary without a stroke. */
  :host(
      [variant="soft"][pressed]:not([loading]):not([color]):not([color="primary"]):not(
          [color="danger"]
        )
    )
    [part="base"],
  :host([variant="soft"][color="default"][pressed]:not([loading])) [part="base"],
  :host(
      [variant="ghost"][pressed]:not([loading]):not([color]):not([color="primary"]):not(
          [color="danger"]
        )
    )
    [part="base"],
  :host([variant="ghost"][color="default"][pressed]:not([loading])) [part="base"] {
    box-shadow: inset 0 0 0 var(--vu-border-width) var(--vu-color-border);
  }
  :host([variant="soft"][color="default"][pressed]:not([loading])) [part="base"]:focus-visible,
  :host(
      [variant="soft"][pressed]:not([loading]):not([color]):not([color="primary"]):not(
          [color="danger"]
        )
    )
    [part="base"]:focus-visible,
  :host([variant="ghost"][color="default"][pressed]:not([loading])) [part="base"]:focus-visible,
  :host(
      [variant="ghost"][pressed]:not([loading]):not([color]):not([color="primary"]):not(
          [color="danger"]
        )
    )
    [part="base"]:focus-visible {
    box-shadow:
      inset 0 0 0 var(--vu-border-width) var(--vu-color-border),
      var(--vu-focus-ring);
  }
  :host([variant="outline"][pressed]:not([loading])) [part="base"] {
    background: color-mix(in oklab, var(--btn-strong) 24%, transparent);
    color: var(--btn-soft-fg);
  }
  :host(
      [variant="outline"]:not([color]):not([color="primary"]):not([color="danger"])[pressed]:not(
          [loading]
        )
    )
    [part="base"],
  :host([variant="outline"][color="default"][pressed]:not([loading])) [part="base"] {
    background: var(--vu-color-surface-active);
    color: var(--vu-color-foreground);
  }

  /* Focus-visible — replaces UA outline with our token ring. */
  [part="base"]:focus-visible {
    outline: none;
    box-shadow: var(--vu-focus-ring);
  }

  /* Disabled — opacity + cursor; pointer-events left intact so screen readers can still read tooltips. */
  [part="base"]:disabled,
  [part="base"][aria-disabled="true"] {
    opacity: var(--vu-opacity-disabled-control);
    cursor: not-allowed;
  }

  /* Loading — label chrome hidden (kept in the DOM, so the width never changes), the 
     activity indicator (vu-spinner ticks) centred over the fill in the label colour, no scrim.
     vu-spinner owns its reduced-motion behaviour. */
  :host([loading]) [part="label"],
  :host([loading]) [part="start"],
  :host([loading]) [part="end"] {
    /* Not \`visibility\`: the label must keep naming the button for screen readers. */
    opacity: 0;
  }
  [part="spinner"] {
    --spinner-size: var(--btn-spinner-size);
    position: absolute;
    inset: 0;
    margin: auto;
    inline-size: var(--btn-spinner-size);
    block-size: var(--btn-spinner-size);
    color: currentColor;
  }

  /* Start/end use 'contents' so empty slots add no box; slotted icons still inherit size. */
  [part="start"],
  [part="end"] {
    display: contents;
    font-size: var(--btn-icon-size);
    line-height: 1;
  }
  /* A label longer than the button truncates with an ellipsis instead of painting past the
     capsule (block, so text-overflow applies; snug line box keeps descenders inside the clip). */
  [part="label"] {
    display: block;
    min-inline-size: 0;
    /* The label's own text sets its direction, so an English label in an RTL page keeps its start
       and truncates at its end ("Download th…"). */
    unicode-bidi: plaintext;
    overflow: hidden;
    text-overflow: ellipsis;
    line-height: var(--vu-line-height-snug);
  }
  /* Icon-only: the label holds the glyph — keep it centred and unclipped. */
  :host([icononly]) [part="label"],
  :host([data-icononly]) [part="label"] {
    display: inline-flex;
    align-items: center;
    overflow: visible;
    line-height: 1;
  }
  [part="label"][hidden] {
    display: none;
  }

  /* Slotted icons inherit color and clamp to the icon-size channel. */
  ::slotted(vu-icon) {
    color: inherit;
    font-size: var(--btn-icon-size);
  }

  /* Cluster mode — 'attached' + 'axis' from <vu-button-group>. Flatten shared
     corners so solid/soft/outline read as one surface. Ghost members are
     spaced apart by the group instead (no shared chrome). */
  :host([attached="middle"]:not([variant="ghost"])) [part="base"] {
    border-radius: 0;
  }
  :host([attached="first"][axis="horizontal"]:not([variant="ghost"])) [part="base"] {
    border-start-end-radius: 0;
    border-end-end-radius: 0;
  }
  :host([attached="last"][axis="horizontal"]:not([variant="ghost"])) [part="base"] {
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }
  :host([attached="first"][axis="vertical"]:not([variant="ghost"])) [part="base"] {
    border-end-start-radius: 0;
    border-end-end-radius: 0;
  }
  :host([attached="last"][axis="vertical"]:not([variant="ghost"])) [part="base"] {
    border-start-start-radius: 0;
    border-start-end-radius: 0;
  }

  /* Cluster seam — solid / soft members share one fill, so a hairline on the
     leading edge of every non-first member separates them. Logical insets follow RTL. */
  :host([attached="middle"][variant="solid"]) [part="base"]::before,
  :host([attached="last"][variant="solid"]) [part="base"]::before,
  :host([attached="middle"][variant="soft"]) [part="base"]::before,
  :host([attached="last"][variant="soft"]) [part="base"]::before {
    content: "";
    position: absolute;
    inset-block: 0;
    inset-inline-start: 0;
    inline-size: var(--vu-border-width);
    background: var(--btn-seam);
    pointer-events: none;
  }
  :host([attached="middle"][axis="vertical"][variant="solid"]) [part="base"]::before,
  :host([attached="last"][axis="vertical"][variant="solid"]) [part="base"]::before,
  :host([attached="middle"][axis="vertical"][variant="soft"]) [part="base"]::before,
  :host([attached="last"][axis="vertical"][variant="soft"]) [part="base"]::before {
    inset-block: 0 auto;
    inset-inline: 0;
    inline-size: auto;
    block-size: var(--vu-border-width);
  }

  /* Hold to confirm: the fill grows behind the label from the inline start while the button is
     held and drops back when it is let go. */
  [part="base"]:has(> [part="progress"]) {
    isolation: isolate;
    touch-action: manipulation;
    -webkit-touch-callout: none;
  }
  [part="progress"] {
    /* Neutral shade that moves the fill away from the label colour, so the label keeps contrast. */
    --_hold-fill: color-mix(in oklab, var(--btn-soft-fg) 14%, transparent);
    --_hold-ease: var(--vu-ease-linear);
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    overflow: hidden;
    pointer-events: none;
  }
  :host([variant="solid"]) [part="progress"] {
    --_hold-fill: oklch(from var(--btn-strong-fg) clamp(0, (0.6 - l) * 1000, 1) 0 0 / 28%);
  }
  [part="progress"]::before {
    content: "";
    position: absolute;
    inset: 0;
    background: var(--btn-hold-fill, var(--_hold-fill));
    transform: scaleX(0);
    transform-origin: left;
    transition: transform var(--vu-duration-fast) var(--vu-ease-out-cubic);
  }
  :host(:dir(rtl)) [part="progress"]::before {
    transform-origin: right;
  }
  [part="progress"][data-phase="holding"]::before {
    transform: none;
    transition: transform var(--_hold-duration) var(--_hold-ease);
  }
  /* Waiting for the second assistive-technology click: the whole button is tinted. */
  [part="progress"][data-phase="armed"]::before {
    transform: none;
  }
  /* Keeps the hidden text in the scroll box of the button; against the page it would lengthen it. */
  .status {
    position: relative;
  }
  .visually-hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  /* User preferences */
  @media (prefers-reduced-motion: reduce) {
    [part="base"] {
      transition-duration: var(--vu-duration-instant);
    }
    /* Four still steps instead of a sweep: the wait stays visible without motion. */
    [part="progress"] {
      --_hold-ease: steps(4, jump-start);
    }
    [part="progress"]:not([data-phase="holding"])::before {
      transition: none;
    }
  }

  @media (prefers-contrast: more) {
    :host([variant="outline"]) [part="base"] {
      border-width: calc(var(--vu-border-width-emphasis) * 2);
    }
    [part="base"]:focus-visible {
      box-shadow: none;
      outline: var(--vu-border-width-emphasis) solid currentColor;
      outline-offset: var(--vu-space-half);
    }
  }

  @media (prefers-reduced-transparency: reduce) {
    [part="base"]:disabled {
      opacity: 1;
      filter: grayscale(1);
    }
    @media (hover: hover) {
      :host([variant="outline"]:not([disabled]):not([loading]):not([pressed])) [part="base"]:hover {
        background: var(--vu-color-surface-hover);
      }
      :host([variant="ghost"]:not([disabled]):not([loading]):not([pressed])) [part="base"]:hover {
        background: var(--vu-color-surface-hover);
      }
    }
  }

  @media (forced-colors: active) {
    [part="base"] {
      border: var(--vu-border-width-emphasis) solid CanvasText;
    }
    [part="base"]:focus-visible {
      outline: var(--vu-border-width-emphasis) solid CanvasText;
      outline-offset: var(--vu-space-half);
      box-shadow: none;
    }
    [part="progress"]::before {
      background: Highlight;
      opacity: 0.4;
    }
    /* Members keep their own CanvasText borders, so the seam hairline is not needed here. */
    /* Pressed in forced-colors: ALL custom backgrounds collapse to system
       colors, so without this rule pressed and unpressed look identical.
       Highlight / HighlightText is the spec-blessed pair for "selected /
       active" surfaces; aria-checked / aria-pressed already mark the state
       semantically, this just makes it visible. */
    /* :is([variant], :not([variant])) lifts specificity to match the per-variant pressed rules
       and :is([color], …) lifts it past the colour-specific ones (otherwise a pressed ghost / soft /
       outline button keeps its own fill here). */
    :host([pressed]:is([variant], :not([variant])):is([color], :not([color])):not([loading]))
      [part="base"] {
      background: Highlight;
      color: HighlightText;
      forced-color-adjust: none;
    }
  }
`;
