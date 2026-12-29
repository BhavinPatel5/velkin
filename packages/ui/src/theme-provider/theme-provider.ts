import { html, LitElement } from "lit";
import { defaultTruePresenceConverter } from "../internals/utils/boolean-attribute.js";
import { customElement, property } from "lit/decorators.js";
import { createContext, provide } from "@lit/context";
import { isClient } from "../internals/utils/env.js";
import { setLocale } from "../internals/utils/localize.js";
import {
  createTheme,
  getThemePreference,
  VU_THEME_EVENT,
  resolveActualTheme,
  THEME_KEY,
  type ThemePreference,
  type VuThemeConfig,
} from "./internals/theme-core.js";
import {
  applyThemeVariables,
  detachHostThemeSheet,
  type ThemeHostSheetState,
} from "./internals/theme-injection.js";
import { hiddenHost } from "../internals/styles/hidden-host.css.js";
import { themeProviderStyles } from "./theme-provider.style.js";
import type {
  VuThemeProviderChangeDetail,
  VuThemeProviderScope,
  ThemeContextValue,
} from "./theme-provider.types.js";

export * from "./internals/theme-core.js";
export { defaultThemeCss, themeToCriticalCss } from "./theme-styles.js";
export type {
  VuThemeProviderChangeDetail,
  VuThemeProviderScope,
  ThemeContextValue,
  ThemeConfig,
  ThemePreference,
  VuThemeConfig,
  VuThemeDensity,
  VuThemeMotion,
  VuThemeRadius,
  VuThemeTint,
} from "./theme-provider.types.js";
export { VU_THEME_EVENT } from "./internals/theme-core.js";

export const themeContext = createContext<ThemeContextValue>("vu/theme");

/**
 * @element vu-theme-provider
 *
 * @summary A theme provider component that supplies tokens and locale.
 *
 * @status stable
 * @since 1.0.0
 *
 * @documentation https://velkinui.com/components/theme-provider
 *
 * @slot - App subtree that inherits theme tokens and locale.
 *
 * @property {VuThemeConfig} theme - Theme inputs: `primary`, `neutral`, `tint`, `radius` (`sharp` | `default` | `round`), `density` (`compact` | `default` | `comfortable`), `motion` (`expressive` by default | `calm`) and font stacks. Everything else derives from them, so any combination stays consistent and accessible.
 * @property {VuThemeProviderScope} scope - Where CSS variables are applied. Default: `"root"`.
 * @property {ThemePreference} preference - Stored UI preference. Default: `"system"`.
 * @property {boolean} persist - Persists preference to localStorage when scope includes root. Default: `true`.
 * @property {string} storageKey - localStorage key used when `persist` is on. Default: `"vu-theme-preference"`.
 * @property {boolean} broadcast - Emits global theme events when the active mode changes. Default: `true`.
 * @property {string} locale - BCP 47 locale for built-in `msg()` strings. Default: `"en"`.
 * @property {boolean} injectStyles - When false, skips injected token styles. Default: `true`.
 * @property {boolean} glass - App-wide glassmorphism for elevated surfaces and overlays. Does not paint a page background gradient — set your own. Default: `false`.
 *
 * @method setPreference - Sets preference, optionally persists, and emits theme events when broadcast is true.
 * @method togglePreference - Cycles preference light, dark, then system.
 *
 * @fires {CustomEvent<VuThemeProviderChangeDetail>} vu-theme - Dispatched on the provider (non-bubbling) when `broadcast` is true; a matching event is also dispatched on `window` for global listeners.
 */
@customElement("vu-theme-provider")
export class VuThemeProvider extends LitElement {
  /** Theme inputs expanded into the full light and dark token sheets. */
  @property({ type: Object, attribute: false })
  theme?: VuThemeConfig;

  /** Where CSS variables are applied. */
  @property({ type: String, reflect: true })
  scope: VuThemeProviderScope = "root";

  /** Stored UI preference. Default is always 'system' so SSR matches the first client render. */
  @property({ type: String, reflect: true })
  preference: ThemePreference = "system";

  /** Persists preference to localStorage when scope includes root. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  persist = true;

  /** localStorage key used when `persist` is on. */
  @property({ type: String })
  storageKey = THEME_KEY;

  /** Emits global theme events when the active mode changes. */
  @property({ type: Boolean, converter: defaultTruePresenceConverter })
  broadcast = true;

  /** BCP 47 locale for built-in `msg()` strings. */
  @property({ type: String, reflect: true })
  locale = "en";

  /** When false, skips injected token styles. */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  injectStyles = true;

  /** App-wide glassmorphism for elevated surfaces, overlays, chrome, and fields (no page gradient injection). */
  @property({ type: Boolean, reflect: true, converter: defaultTruePresenceConverter })
  glass = false;

  @provide({ context: themeContext })
  private _ctx!: ThemeContextValue;

  /** Resolved light/dark; not `@state` — `render()` is a slot, tokens go out via CSS + context. */
  private mode: "light" | "dark" = "light";

  private media: MediaQueryList | null = null;
  private hostSheet: ThemeHostSheetState = { hostSheet: null, hostStyleEl: null };
  /** Mode last written to the DOM; a change (not the first paint) suppresses transitions. */
  private _appliedMode: "light" | "dark" | null = null;
  private _transitionSuppressRaf = 0;
  /** Restores the durations zeroed by a theme switch (also run on disconnect). */
  private _restoreDurations: (() => void) | null = null;

  static override styles = [themeProviderStyles, hiddenHost];

  override connectedCallback(): void {
    super.connectedCallback();
    this.mode = resolveActualTheme(this.preference);
    this._syncLocale();
    this.pushContext();
    this.setupSystemWatcher();
    /* No render root yet while hydration is deferred; the first update applies the theme then. */
    if (this.scope === "host" && isClient() && this.renderRoot) {
      this.applyVariables();
    }
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.media?.removeEventListener("change", this.onSystemChange);
    // Never leave zeroed durations behind if removed mid theme switch.
    this._restoreDurations?.();
    detachHostThemeSheet(this.hostSheet, this.scope, this.renderRoot);
  }

  protected override willUpdate(changed: Map<string, unknown>): void {
    this.scope ??= "root";
    this.preference ??= "system";
    this.locale ??= "en";
    if (changed.has("locale")) {
      this._syncLocale();
    }

    const prefChanged = changed.has("preference");
    const scopeChanged = changed.has("scope");
    const themeChanged = changed.has("theme");
    const injectChanged = changed.has("injectStyles");
    const glassChanged = changed.has("glass");

    let modeChanged = false;

    if (prefChanged || scopeChanged) {
      const nextMode = resolveActualTheme(this.preference);
      if (nextMode !== this.mode) {
        this.mode = nextMode;
        modeChanged = true;
      }
    }

    const hydrated = !!this.hasUpdated;
    const canApplyNow = this.scope === "host" || hydrated;
    if (
      canApplyNow &&
      (modeChanged || scopeChanged || themeChanged || injectChanged || glassChanged)
    ) {
      this.applyVariables();
    }

    if (
      prefChanged ||
      modeChanged ||
      themeChanged ||
      scopeChanged ||
      injectChanged ||
      glassChanged
    ) {
      this.pushContext();
    }
  }

  override firstUpdated(): void {
    if (this.scope === "root" || this.scope === "both") {
      this.applyVariables();
    }
    this._queuePersistedPreferenceRestore();
  }

  setPreference(pref: ThemePreference): void {
    try {
      if (this.persist && (this.scope === "root" || this.scope === "both")) {
        localStorage.setItem(this.storageKey || THEME_KEY, pref);
      }
    } catch {}
    this.preference = pref;
    this._emitThemeChangeGlobal();
  }

  togglePreference(): ThemePreference {
    const current = this.preference ?? getThemePreference(this.storageKey);
    const next: ThemePreference =
      current === "light" ? "dark" : current === "dark" ? "system" : "light";
    this.setPreference(next);
    return next;
  }

  /** After hydrate — writing `preference` in firstUpdated would trigger Lit change-in-update. */
  private _queuePersistedPreferenceRestore(): void {
    if (!this.persist || !isClient() || this.preference !== "system") return;
    const stored = getThemePreference(this.storageKey);
    if (stored === "system") return;
    queueMicrotask(() => {
      if (!this.isConnected || !this.persist || this.preference !== "system") return;
      this.preference = stored;
    });
  }

  private onSystemChange = (): void => {
    if ((this.preference ?? getThemePreference(this.storageKey)) === "system") {
      this.mode = resolveActualTheme("system");
      this.applyVariables();
      this.pushContext();
      /* Same gate as every other emission: broadcast=false stays silent on OS flips. */
      if (this.broadcast) this._dispatchVuTheme(this._themeChangeDetail());
    }
  };

  private setupSystemWatcher(): void {
    if (!isClient() || !window.matchMedia) return;
    this.media = window.matchMedia("(prefers-color-scheme: dark)");
    this.media.addEventListener("change", this.onSystemChange);
  }

  private applyVariables(): void {
    if (this._appliedMode !== null && this._appliedMode !== this.mode) {
      this._suppressTransitionsForThemeSwitch();
    }
    this._appliedMode = this.mode;
    this.toggleAttribute("data-glass", this.glass);
    applyThemeVariables({
      el: this,
      renderRoot: this.renderRoot,
      sheet: this.hostSheet,
      mode: this.mode,
      scope: this.scope,
      injectStyles: this.injectStyles,
      theme: this.theme ?? undefined,
      preference: this.preference,
      broadcast: this.broadcast,
      glass: this.glass,
    });
  }

  /**
   * Light/dark switch: every colour transition would otherwise cross-fade the whole UI.
   * Components time transitions with `--vu-duration-*`, and custom properties inherit through
   * shadow roots, so zeroing them inline on the theme root for two frames suppresses every
   * transition without per-component code. Consumer inline values are restored afterwards.
   */
  private _suppressTransitionsForThemeSwitch(): void {
    if (!isClient() || typeof requestAnimationFrame !== "function") return;
    const targets: HTMLElement[] = [this];
    if (this.scope === "root" || this.scope === "both") targets.push(document.documentElement);
    const tokens = ["fast", "normal", "slow", "exit"].map((t) => `--vu-duration-${t}`);
    const saved = targets.map((el) =>
      tokens.map((t) => [el.style.getPropertyValue(t), el.style.getPropertyPriority(t)] as const),
    );
    // A switch during a pending restore keeps the original saved values.
    if (this._restoreDurations) {
      cancelAnimationFrame(this._transitionSuppressRaf);
    } else {
      this._restoreDurations = () => {
        cancelAnimationFrame(this._transitionSuppressRaf);
        this._restoreDurations = null;
        targets.forEach((el, i) =>
          tokens.forEach((t, j) => {
            const [value, priority] = saved[i]![j]!;
            if (value) el.style.setProperty(t, value, priority);
            else el.style.removeProperty(t);
          }),
        );
      };
    }
    targets.forEach((el) => tokens.forEach((t) => el.style.setProperty(t, "0ms")));
    this._transitionSuppressRaf = requestAnimationFrame(() => {
      this._transitionSuppressRaf = requestAnimationFrame(() => this._restoreDurations?.());
    });
  }

  private _emitThemeChangeGlobal(): void {
    if (!this.broadcast || (this.scope !== "root" && this.scope !== "both")) return;
    this._dispatchVuTheme(this._themeChangeDetail());
  }

  private _dispatchVuTheme(detail: VuThemeProviderChangeDetail): void {
    this.dispatchEvent(
      new CustomEvent<VuThemeProviderChangeDetail>(VU_THEME_EVENT, {
        detail,
        bubbles: false,
        composed: true,
      }),
    );
  }

  private _themeChangeDetail(): VuThemeProviderChangeDetail {
    return {
      mode: resolveActualTheme(this.preference),
      preference: this.preference,
    };
  }

  private _syncLocale(): void {
    void setLocale(this.locale ?? "en");
  }

  private pushContext(): void {
    this._ctx = {
      mode: this.mode,
      preference: this.preference,
      theme: createTheme(this.theme ?? undefined, this),
      setPreference: (pref: ThemePreference) => this.setPreference(pref),
      togglePreference: () => this.togglePreference(),
    };
  }

  override render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-theme-provider": VuThemeProvider;
  }
}
