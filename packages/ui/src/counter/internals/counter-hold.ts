/** Press-and-hold repeat state for `<vu-counter>` stepper buttons. */
export type CounterHoldState = {
  disabled: boolean;
  readonly: boolean;
  holdDelay: number;
  holdInterval: number;
  holdAccelerate: boolean;
  holdTimer: number | null;
  holdIntervalId: number | null;
  holdTicks: number;
};

/**
 * Fires once immediately, then repeats `action` after `holdDelay` while the pointer stays down.
 * With `wait` the first one comes after `holdDelay` too.
 */
export function startCounterHold(state: CounterHoldState, action: () => void, wait = false): void {
  if (state.disabled || state.readonly) return;
  stopCounterHold(state);
  state.holdTicks = 0;
  if (!wait) action();
  const delay = Math.max(0, state.holdDelay);
  state.holdTimer = window.setTimeout(() => {
    state.holdTimer = null;
    if (wait) action();
    scheduleCounterHoldTick(state, action);
  }, delay);
}

/** Starts the repeating interval; halves the delay after five ticks when `holdAccelerate` is set. */
export function scheduleCounterHoldTick(state: CounterHoldState, action: () => void): void {
  const base = Math.max(16, state.holdInterval);
  const accelerated = state.holdAccelerate && state.holdTicks >= 5;
  const interval = accelerated ? Math.max(16, Math.floor(base / 2)) : base;
  const id = window.setInterval(() => {
    state.holdTicks += 1;
    action();
    // Reschedule at the faster rate once the hold has lasted five ticks (the interval length
    // is fixed when created, so it must be replaced). Skip if `action` stopped the hold.
    if (
      !accelerated &&
      state.holdAccelerate &&
      state.holdTicks >= 5 &&
      state.holdIntervalId === id
    ) {
      clearInterval(id);
      state.holdIntervalId = null;
      scheduleCounterHoldTick(state, action);
    }
  }, interval);
  state.holdIntervalId = id;
}

/** Clears press-and-hold timers and resets the tick counter. */
export function stopCounterHold(state: CounterHoldState): void {
  if (state.holdTimer !== null) {
    clearTimeout(state.holdTimer);
    state.holdTimer = null;
  }
  if (state.holdIntervalId !== null) {
    clearInterval(state.holdIntervalId);
    state.holdIntervalId = null;
  }
  state.holdTicks = 0;
}
