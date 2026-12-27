import { html, nothing, type TemplateResult } from "lit";
import { ICONS } from "../../internals/icon.js";
import { msg, str } from "../../internals/utils/localize.js";
import { formatVideoRemaining, formatVideoTime } from "./video-format.js";

/** Seconds from the live edge that still count as "at live". */
const LIVE_EDGE_TOLERANCE_S = 10;

export type VideoControlsContext = {
  controls: boolean;
  controlsHidden: boolean;
  playing: boolean;
  muted: boolean;
  volumeUnavailable: boolean;
  volumeOpen: boolean;
  fullscreen: boolean;
  /** False when no fullscreen mechanism is available (button hidden). */
  fullscreenAvailable: boolean;
  currentTime: number;
  duration: number;
  /** Live stream (`duration === Infinity`): the scrubber spans the seekable (DVR) window. */
  live: boolean;
  /** Seekable window start / end in seconds (live streams). */
  seekStart: number;
  seekEnd: number;
  progressPercent: number;
  volumePercent: number;
  /** The media has caption or subtitle tracks (shows the CC toggle). */
  hasCaptions: boolean;
  captionsOn: boolean;
  playLabel: string;
  pauseLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  fullscreenLabel: string;
  exitFullscreenLabel: string;
  seekLabel: string;
  volumeLabel: string;
  captionsLabel: string;
  onPlayToggle(): void;
  onVolumeButtonClick(): void;
  onVolumeClose(): void;
  onFullscreenToggle(): void;
  onCaptionsToggle(): void;
  onSeekInput(event: Event): void;
  onSeekChange(event: Event): void;
  /** Arrow keys on the scrubber: fixed ±5s steps (`step="any"` has no native key step). */
  onSeekKeydown(event: KeyboardEvent): void;
  onVolumeInput(event: Event): void;
};

export function renderVideoControls(ctx: VideoControlsContext): TemplateResult | typeof nothing {
  if (!ctx.controls) return nothing;

  const playPauseLabel = ctx.playing
    ? ctx.pauseLabel.trim() ||
      String(msg("Pause", { desc: "Accessible name for the video pause control." }))
    : ctx.playLabel.trim() ||
      String(msg("Play", { desc: "Accessible name for the video play control." }));

  const muteToggleLabel = ctx.muted
    ? ctx.unmuteLabel.trim() ||
      String(msg("Unmute", { desc: "Accessible name for the video unmute control." }))
    : ctx.muteLabel.trim() ||
      String(msg("Mute", { desc: "Accessible name for the video mute control." }));

  const volumeButtonLabel = ctx.volumeUnavailable
    ? muteToggleLabel
    : ctx.volumeLabel.trim() ||
      String(
        msg("Volume", {
          id: "nu.video.volumeControl",
          desc: "Accessible name for the video volume control.",
        }),
      );

  const volumeSliderLabel =
    ctx.volumeLabel.trim() ||
    String(
      msg("Volume", {
        id: "nu.video.volumeSlider",
        desc: "Accessible name for the video volume slider.",
      }),
    );

  const fullscreenLabel = ctx.fullscreen
    ? ctx.exitFullscreenLabel.trim() ||
      String(msg("Exit fullscreen", { desc: "Accessible name for exiting video fullscreen." }))
    : ctx.fullscreenLabel.trim() ||
      String(msg("Enter fullscreen", { desc: "Accessible name for entering video fullscreen." }));

  const seekLabel =
    ctx.seekLabel.trim() ||
    String(msg("Seek", { desc: "Accessible name for the video seek slider." }));

  const captionsLabel =
    ctx.captionsLabel.trim() ||
    String(msg("Captions", { desc: "Accessible name for the video captions (subtitles) toggle." }));

  const liveText = String(
    msg("Live", { desc: "Video time readout and seek value for a live stream at the live edge." }),
  );

  let currentText = formatVideoTime(ctx.currentTime);
  let remainingText = formatVideoRemaining(ctx.currentTime, ctx.duration);
  let timeText = `${currentText} / ${formatVideoTime(ctx.duration)}`;
  let seekMin = 0;
  let seekMax = ctx.duration || 0;
  let seekDisabled = false;
  if (ctx.live) {
    // Live: no total duration. The scrubber covers the DVR window; time reads as distance
    // from the live edge.
    seekMin = ctx.seekStart;
    seekMax = ctx.seekEnd;
    seekDisabled = !(ctx.seekEnd > ctx.seekStart);
    const behind = Math.max(0, ctx.seekEnd - ctx.currentTime);
    const atEdge = seekDisabled || behind <= LIVE_EDGE_TOLERANCE_S;
    currentText = liveText;
    remainingText = atEdge ? "" : `-${formatVideoTime(behind)}`;
    timeText = atEdge
      ? liveText
      : String(
          msg(str`${formatVideoTime(behind)} behind live`, {
            desc: "Video seek value for a live stream that is played behind the live edge.",
          }),
        );
  }
  const showChrome = !ctx.controlsHidden || !ctx.playing;
  const volumeFill = ctx.muted ? 0 : ctx.volumePercent;
  const volumeValue = ctx.muted ? 0 : ctx.volumePercent / 100;
  const volumeIcon = ctx.muted || ctx.volumePercent === 0 ? ICONS.volumeMute : ICONS.volumeHigh;

  return html`
    <div part="controls" data-visible=${showChrome ? "" : nothing}>
      <button type="button" part="play" aria-label=${playPauseLabel} @click=${ctx.onPlayToggle}>
        <vu-icon
          animated
          .icon=${ctx.playing ? ICONS.pause : ICONS.play}
          aria-hidden="true"
        ></vu-icon>
      </button>

      <div part="bottom-bar">
        <span part="time-current" aria-hidden="true">${currentText}</span>
        <input
          part="seek"
          type="range"
          min=${seekMin}
          max=${seekMax}
          step="any"
          ?disabled=${seekDisabled}
          .value=${String(ctx.currentTime)}
          style=${`--video-progress: ${ctx.progressPercent}%; --video-progress-ratio: ${ctx.progressPercent / 100}`}
          aria-label=${seekLabel}
          aria-valuemin=${seekMin}
          aria-valuemax=${seekMax}
          aria-valuenow=${ctx.currentTime}
          aria-valuetext=${timeText}
          @input=${ctx.onSeekInput}
          @change=${ctx.onSeekChange}
          @keydown=${ctx.onSeekKeydown}
        />
        <span part="time-remaining" aria-hidden="true">${remainingText}</span>
        <div part="actions">
          <div part="volume-shell">
            <button
              type="button"
              part="mute"
              aria-label=${volumeButtonLabel}
              aria-haspopup=${ctx.volumeUnavailable ? nothing : "true"}
              aria-expanded=${ctx.volumeUnavailable ? nothing : ctx.volumeOpen ? "true" : "false"}
              aria-pressed=${ctx.muted ? "true" : "false"}
              @click=${(event: Event) => {
                event.stopPropagation();
                ctx.onVolumeButtonClick();
              }}
            >
              <vu-icon .icon=${volumeIcon} aria-hidden="true"></vu-icon>
            </button>
            ${
              ctx.volumeUnavailable
                ? nothing
                : html`
                    <div part="volume-popover" data-open=${ctx.volumeOpen ? "" : nothing}>
                      <div part="volume-rail" style=${`--video-volume: ${volumeFill}%`}>
                        <input
                          part="volume"
                          type="range"
                          orient="vertical"
                          min="0"
                          max="1"
                          step="0.05"
                          .value=${String(volumeValue)}
                          style=${`--video-volume: ${volumeFill}%`}
                          aria-label=${volumeSliderLabel}
                          aria-valuemin="0"
                          aria-valuemax="1"
                          aria-valuenow=${volumeValue}
                          @input=${ctx.onVolumeInput}
                          @click=${(event: Event) => event.stopPropagation()}
                        />
                      </div>
                    </div>
                  `
            }
          </div>
          ${
            ctx.hasCaptions
              ? html`
                  <button
                    type="button"
                    part="captions"
                    aria-label=${captionsLabel}
                    aria-pressed=${ctx.captionsOn ? "true" : "false"}
                    @click=${(event: Event) => {
                      event.stopPropagation();
                      ctx.onCaptionsToggle();
                    }}
                  >
                    <span class="captions-glyph" aria-hidden="true">CC</span>
                  </button>
                `
              : nothing
          }
          ${
            ctx.fullscreenAvailable
              ? html`
                  <button
                    type="button"
                    part="fullscreen"
                    aria-label=${fullscreenLabel}
                    aria-pressed=${ctx.fullscreen ? "true" : "false"}
                    @click=${(event: Event) => {
                      event.stopPropagation();
                      ctx.onFullscreenToggle();
                    }}
                  >
                    <vu-icon
                      .icon=${ctx.fullscreen ? ICONS.fullscreenExit : ICONS.fullscreen}
                      aria-hidden="true"
                    ></vu-icon>
                  </button>
                `
              : nothing
          }
        </div>
      </div>
    </div>
  `;
}
