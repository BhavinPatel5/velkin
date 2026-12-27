import { html, LitElement, type PropertyValues } from "lit";
import { localized } from "@lit/localize";
import { customElement, property, state } from "lit/decorators.js";
import { when } from "lit/directives/when.js";
import { withComponentPresets } from "../internals/controllers/preset-controller.js";
import { ICONS } from "../internals/icon.js";
import { isClient } from "../internals/utils/env.js";
import { returnFocusFrom } from "../internals/utils/focus.js";
import { msg, str } from "../internals/utils/localize.js";
import { VuButton } from "../button/button.js";
import { VuDropdown } from "../dropdown/dropdown.js";
import { VuDropdownItem } from "../dropdown-item/dropdown-item.js";
import { VuIcon } from "../icon/icon.js";
import { VuWaveform } from "../waveform/waveform.js";
import { micSelectorStyles } from "./mic-selector.style.js";
import type {
  VuMicSelectorChangeDetail,
  VuMicSelectorMuteChangeDetail,
  VuMicSelectorSize,
  VuMicSelectorState,
  VuMicSelectorStateChangeDetail,
  VuMicSelectorStreamDetail,
} from "./mic-selector.types.js";

export type {
  VuMicSelectorChangeDetail,
  VuMicSelectorMuteChangeDetail,
  VuMicSelectorSize,
  VuMicSelectorState,
  VuMicSelectorStateChangeDetail,
  VuMicSelectorStreamDetail,
} from "./mic-selector.types.js";

/** `undefined` in old browsers and on pages without https. */
function mediaDevices(): MediaDevices | undefined {
  const media = isClient() ? navigator.mediaDevices : undefined;
  return typeof media?.getUserMedia === "function" ? media : undefined;
}

const stop = (event: Event) => event.stopPropagation();

/**
 * @element vu-mic-selector
 *
 * @summary A microphone selector component with a device menu, mute button and live level.
 *
 * @status stable
 * @since 0.1.0
 *
 * @documentation https://velkinui.com/docs/components/mic-selector
 * @dependency vu-button
 * @dependency vu-dropdown
 * @dependency vu-dropdown-item
 * @dependency vu-icon
 * @dependency vu-waveform
 *
 * @uiVModel value vu-change detail=value
 * @uiVModel muted vu-mute-change detail=muted
 *
 * @property {string} value - Chosen microphone (`deviceId`); empty uses the browser's default. Default: `""`.
 * @property {boolean} active - Turns the microphone on, asking for permission when needed. The buttons set it too; a failed start clears it. Default: `false`.
 * @property {boolean} muted - Silences the microphone without turning it off. Default: `false`.
 * @property {boolean} disabled - Blocks the controls. Default: `false`.
 * @property {string} label - Accessible name. Default: localized "Microphone".
 * @property {VuMicSelectorSize} size - Control height. Default: `"md"`.
 * @property {MediaStream | null} stream - The open microphone, read-only. It stops when `active` is cleared, the device changes or the element is removed; `clone()` it to keep recording.
 * @property {VuMicSelectorState} state - `prompt`, `ready`, `denied`, `no-device`, `disconnected`, `busy` or `unsupported`; read-only.
 *
 * @fires {CustomEvent<VuMicSelectorChangeDetail>} vu-change - A microphone was picked.
 * @fires {CustomEvent<VuMicSelectorStreamDetail>} vu-stream - The microphone opened (`stream`) or closed (`null`).
 * @fires {CustomEvent<VuMicSelectorMuteChangeDetail>} vu-mute-change - Muted or unmuted with the button.
 * @fires {CustomEvent<VuMicSelectorStateChangeDetail>} vu-state-change - Permission or devices changed.
 *
 * @csspart base - The row.
 * @csspart allow - Button that asks for permission.
 * @csspart mute - Turns the microphone on, then mutes and unmutes it.
 * @csspart trigger - Button that opens the device menu.
 * @csspart meter - Live level.
 * @csspart message - What is wrong and what to do.
 */
@customElement("vu-mic-selector")
@localized()
@withComponentPresets
export class VuMicSelector extends LitElement {
  static override styles = micSelectorStyles;

  static dependencies: Record<string, CustomElementConstructor> = {
    "vu-button": VuButton,
    "vu-dropdown": VuDropdown,
    "vu-dropdown-item": VuDropdownItem,
    "vu-icon": VuIcon,
    "vu-waveform": VuWaveform,
  };

  /** Chosen microphone (`deviceId`). */
  @property({ type: String }) value = "";
  /** Turns the microphone on. */
  @property({ type: Boolean, reflect: true }) active = false;
  /** Silences the microphone without turning it off. */
  @property({ type: Boolean, reflect: true }) muted = false;
  /** Blocks the controls. */
  @property({ type: Boolean, reflect: true }) disabled = false;
  /** Accessible name. */
  @property({ type: String }) label = "";
  /** Control height. */
  @property({ type: String, reflect: true }) size: VuMicSelectorSize = "md";

  /** `null` until the browser has answered. */
  @state() private _state: VuMicSelectorState | null = null;
  @state() private _devices: MediaDeviceInfo[] = [];
  @state() private _stream: MediaStream | null = null;
  @state() private _opening = false;

  /** `value` the open stream was asked for. */
  private _openedFor = "";
  /** Names seen so far, so an unplugged microphone keeps its name. */
  private readonly _names = new Map<string, string>();
  private _permission: PermissionStatus | null = null;
  /** Rise with every request, so a late answer to an old one is dropped. */
  private _openTurn = 0;
  private _listTurn = 0;
  /** Focus moves from the Allow button to the menu that replaces it. */
  private _allowPressed = false;

  /** The open microphone. */
  get stream(): MediaStream | null {
    return this._stream;
  }

  /** Permission and device state. */
  get state(): VuMicSelectorState {
    return this._state ?? "prompt";
  }

  override connectedCallback(): void {
    super.connectedCallback();
    mediaDevices()?.addEventListener?.("devicechange", this._onDevicesChanged);
    if (this.hasUpdated) this._start();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    mediaDevices()?.removeEventListener?.("devicechange", this._onDevicesChanged);
    this._permission?.removeEventListener("change", this._onDevicesChanged);
    this._permission = null;
    this._openTurn++;
    this._listTurn++;
    this._opening = false;
    this._setStream(null);
  }

  protected override firstUpdated(): void {
    this._start();
  }

  protected override updated(changed: PropertyValues): void {
    if (changed.has("muted")) {
      this._applyMute();
      if (this.muted) this.renderRoot.querySelector<VuWaveform>('[part="meter"]')?.clear();
    }
    /* The first update is left to _start(). */
    const activeChanged = changed.get("active") !== undefined;
    if (activeChanged || (this.active && changed.get("value") !== undefined)) void this._sync();
    else if (changed.get("value") !== undefined) void this._refresh();
    if (this._allowPressed && changed.has("_state") && this._state !== "prompt") {
      this._allowPressed = false;
      const trigger = this.renderRoot.querySelector<VuButton>('[part="trigger"]');
      void trigger?.updateComplete.then(() => returnFocusFrom(this, trigger));
    }
  }

  private _start(): void {
    void this._refresh();
    if (this.active) void this._sync();
  }

  private _emit<T>(type: string, detail: T): void {
    this.dispatchEvent(new CustomEvent<T>(type, { detail, bubbles: true, composed: true }));
  }

  private _setState(next: VuMicSelectorState): void {
    if (next === this._state) return;
    this._state = next;
    this._emit<VuMicSelectorStateChangeDetail>("vu-state-change", { state: next });
  }

  /** Swaps the open stream and stops the old one, which this element opened. */
  private _setStream(stream: MediaStream | null): void {
    const old = this._stream;
    if (old === stream) return;
    for (const track of old?.getTracks() ?? []) {
      track.removeEventListener("ended", this._onEnded);
      track.stop();
    }
    this._stream = stream;
    this._applyMute();
    for (const track of stream?.getTracks() ?? []) track.addEventListener("ended", this._onEnded);
    this._emit<VuMicSelectorStreamDetail>("vu-stream", { stream });
  }

  private _applyMute(): void {
    for (const track of this._stream?.getAudioTracks() ?? []) track.enabled = !this.muted;
  }

  /** Asks the browser what it allows, without prompting; unknown in some browsers. */
  private async _permissionState(): Promise<PermissionState | null> {
    if (!this._permission) {
      try {
        const status = await navigator.permissions.query({ name: "microphone" as PermissionName });
        if (!this.isConnected) return status.state;
        this._permission = status;
        status.addEventListener("change", this._onDevicesChanged);
      } catch {
        return null;
      }
    }
    return this._permission.state;
  }

  /** Lists the microphones and works out the state. Never prompts. */
  private async _refresh(): Promise<void> {
    const turn = ++this._listTurn;
    await this.updateComplete;
    const media = mediaDevices();
    const all = (await media?.enumerateDevices().catch(() => null)) ?? [];
    const permission = media ? await this._permissionState() : null;
    if (turn !== this._listTurn) return;
    const devices = all.filter((d) => d.kind === "audioinput");
    /* Names stay blank until permission is given. */
    const named = devices.some((d) => d.label);
    this._devices = named || this._stream ? devices : [];
    for (const d of this._devices) {
      /* Chrome adds the USB id: "Yeti (046d:0ab7)". */
      if (d.label)
        this._names.set(d.deviceId, d.label.replace(/\s*\([\da-f]{4}:[\da-f]{4}\)$/i, ""));
    }
    const gone = !!this.value && !devices.some((d) => d.deviceId === this.value);
    if (!media) this._setState("unsupported");
    else if (permission === "denied") this._setState("denied");
    else if (!devices.length) this._setState("no-device");
    else if (!this._devices.length) this._setState("prompt");
    else this._setState(gone ? "disconnected" : "ready");
  }

  /** Opens, swaps or closes the microphone to match `active` and `value`. */
  private async _sync(): Promise<void> {
    const turn = ++this._openTurn;
    await this.updateComplete;
    if (turn !== this._openTurn) return;
    const media = mediaDevices();
    if (!this.active || !media) {
      this._opening = false;
      this.active = false;
      this._setStream(null);
      return;
    }
    const value = this.value;
    if (this._stream && this._openedFor === value) {
      this._opening = false;
      return;
    }
    this._opening = true;
    let stream: MediaStream | null = null;
    let failure = "";
    try {
      stream = await media.getUserMedia({
        audio: value ? { deviceId: { exact: value } } : true,
      });
    } catch (error) {
      failure = (error as Error | null)?.name || "Error";
    }
    if (turn !== this._openTurn) {
      for (const track of stream?.getTracks() ?? []) track.stop();
      return;
    }
    this._openedFor = value;
    this._setStream(stream);
    /* List first: an outcome of this request must not be overwritten by it. */
    await this._refresh();
    if (turn !== this._openTurn) return;
    this._opening = false;
    if (failure) await this._fail(failure);
  }

  private async _fail(name: string): Promise<void> {
    /* The chosen one is missing: stay on, so it resumes when it is back or another is picked. */
    if (name === "OverconstrainedError") return this._setState("disconnected");
    this.active = false;
    if (name === "NotFoundError") return this._setState("no-device");
    if (name !== "NotAllowedError" && name !== "SecurityError") return this._setState("busy");
    /* A dismissed question can be asked again; a refusal cannot. */
    this._setState((await this._permissionState()) === "prompt" ? "prompt" : "denied");
  }

  /** Devices or permission changed: a microphone that is meant to be on comes back by itself. */
  private readonly _onDevicesChanged = async (): Promise<void> => {
    await this._refresh();
    if (this.active && !this._stream && !this._opening && this._state === "ready") {
      await this._sync();
    }
  };

  private readonly _onEnded = (): void => {
    this._setStream(null);
    void this._onDevicesChanged();
  };

  private _onAllow = (): void => {
    this._allowPressed = true;
    this.active = true;
  };

  private _onMicButton = (): void => {
    if (this.active && !this._opening) this.muted = !this.muted;
    else if (this.muted) this.muted = false;
    else {
      this.active = true;
      return;
    }
    this.active = true;
    this._emit<VuMicSelectorMuteChangeDetail>("vu-mute-change", { muted: this.muted });
  };

  private _onSelect = (event: CustomEvent<{ value: string }>): void => {
    event.stopPropagation();
    const { value } = event.detail;
    if (value === this.value) return;
    this.value = value;
    this._emit<VuMicSelectorChangeDetail>("vu-change", {
      value,
      label: this._names.get(value) ?? "",
    });
  };

  /** The chosen microphone, or the one the browser uses. */
  private _currentId(): string {
    if (this.value) return this.value;
    const used = this._stream?.getAudioTracks()[0]?.getSettings?.().deviceId;
    return (
      this._devices.find((d) => d.deviceId === used)?.deviceId ?? this._devices[0]?.deviceId ?? ""
    );
  }

  private _message(): string {
    switch (this._state) {
      case "denied":
        return msg("Microphone access is blocked. Allow it in your browser's site settings.", {
          desc: "The browser refuses microphone access.",
        });
      case "no-device":
        return msg("No microphone found. Connect one to continue.", {
          desc: "No microphone is connected.",
        });
      case "disconnected":
        return msg("This microphone was disconnected. Choose another one.", {
          desc: "The selected microphone was unplugged.",
        });
      case "busy":
        return msg("This microphone can't be used. Close other apps that use it and try again.", {
          desc: "The microphone could not be opened.",
        });
      case "unsupported":
        return isClient() && globalThis.isSecureContext === false
          ? msg("The microphone only works on a secure (https) page.", {
              desc: "The page was opened without https.",
            })
          : msg("This browser can't use a microphone.", {
              desc: "The browser has no microphone access.",
            });
      default:
        return "";
    }
  }

  private _renderMicButton() {
    const on = this.active || this._opening;
    const name = this.muted
      ? msg("Unmute microphone", { desc: "Microphone button while muted." })
      : on
        ? msg("Mute microphone", { desc: "Microphone button while on." })
        : msg("Turn on microphone", { desc: "Microphone button while off." });
    return html`<vu-button
      part="mute"
      iconOnly
      radius="md"
      variant=${on || this.muted ? "soft" : "outline"}
      color=${this.muted ? "danger" : "default"}
      size=${this.size}
      .label=${name}
      ?disabled=${this.disabled || this._state === "unsupported" || this._state === "no-device"}
      @click=${this._onMicButton}
      ><span class="mic" ?data-muted=${this.muted} aria-hidden="true"
        ><vu-icon icon=${ICONS.mic}></vu-icon
        ><vu-icon class="off" icon=${ICONS.micOff}></vu-icon></span
    ></vu-button>`;
  }

  private _renderMenu(name: string) {
    const current = this._currentId();
    const blocked = this.disabled || !this._devices.length || this._state === "denied";
    return html`<vu-dropdown
      .size=${this.size}
      .value=${current}
      .disabled=${blocked}
      @vu-select=${this._onSelect}
      @vu-open=${stop}
      @vu-close=${stop}
      @vu-open-change=${stop}
    >
      <vu-button
        slot="trigger"
        part="trigger"
        block
        variant="outline"
        radius="md"
        size=${this.size}
        .disabled=${blocked}
      >
        <span class="device" dir="auto">${this._names.get(current) || name}</span>
        <vu-icon
          slot="end"
          class="chevron"
          icon=${ICONS.selectChevron}
          aria-hidden="true"
        ></vu-icon>
      </vu-button>
      ${this._devices.map(
        (d, i) =>
          html`<vu-dropdown-item
            kind="radio"
            .value=${d.deviceId}
            .label=${
              this._names.get(d.deviceId) ||
              msg(str`Microphone ${i + 1}`, { desc: "Name of a microphone without one." })
            }
            .checked=${d.deviceId === current}
          ></vu-dropdown-item>`,
      )}
    </vu-dropdown>`;
  }

  override render() {
    const name = this.label.trim() || msg("Microphone", { desc: "Microphone selector name." });
    return html`
      <div part="base" role="group" aria-label=${name}>
        ${when(
          this._state === "prompt",
          () =>
            html`<vu-button
              part="allow"
              variant="outline"
              radius="md"
              size=${this.size}
              ?disabled=${this.disabled}
              ?loading=${this._opening}
              @click=${this._onAllow}
            >
              <vu-icon slot="start" icon=${ICONS.mic} aria-hidden="true"></vu-icon>
              ${msg("Allow microphone", { desc: "Button that asks for microphone permission." })}
            </vu-button>`,
          () =>
            html`${this._renderMicButton()}${this._renderMenu(name)}
            ${when(
              this._stream,
              () =>
                html`<vu-waveform
                  part="meter"
                  size="sm"
                  aria-hidden="true"
                  .stream=${this.muted ? null : this._stream}
                ></vu-waveform>`,
            )}`,
        )}
      </div>
      <p part="message" role="status">${this._message()}</p>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "vu-mic-selector": VuMicSelector;
  }
}
