import type { VuOtpChangeDetail, VuOtpClearDetail } from "../otp.types.js";

/** Commit surface for blur/enter handlers. */
export type OtpCommitHost = {
  disabled: boolean;
  value: string;
  length: number;
  _lastCommitted: string;
  _syncAndValidate(entryDone: boolean): void;
  dispatchEvent(event: Event): boolean;
};

/** Emits `vu-change` when the value changed; `entryDone` also turns on error display. */
export function commitOtpValue(
  host: OtpCommitHost & { _lastCommitted: string },
  entryDone: boolean,
): void {
  if (host.disabled) return;

  const canonical = (host.value ?? "").slice(0, host.length);
  host._syncAndValidate(entryDone);

  if (canonical !== host._lastCommitted) {
    host._lastCommitted = canonical;
    const detail: VuOtpChangeDetail = { value: canonical };
    host.dispatchEvent(
      new CustomEvent<VuOtpChangeDetail>("vu-change", {
        detail,
        bubbles: true,
        composed: true,
      }),
    );
  }
}

/** Clears OTP state and emits `vu-clear`. */
export function dispatchOtpClear(host: OtpCommitHost, value: string): void {
  const detail: VuOtpClearDetail = { value };
  host.dispatchEvent(
    new CustomEvent<VuOtpClearDetail>("vu-clear", {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}
