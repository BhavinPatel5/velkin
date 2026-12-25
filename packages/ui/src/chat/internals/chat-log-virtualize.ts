import { Virtualizer } from "../../internals/virtualizer/index.js";

/** Fallback message block-size; the engine measures visible nodes. */
export const CHAT_MESSAGE_ESTIMATE = 48;

/** Matches `--chat-surface-gap` at size md (`--vu-space-3`). */
export const CHAT_MESSAGE_GAP = 12;

export const CHAT_VIRTUAL_OVERSCAN = 6;

export type ChatLogVirtualState = {
  engine: Virtualizer | null;
  keys: WeakMap<HTMLElement, string>;
  keySeq: number;
  raf: number;
};

/** Default-slot message nodes (named slots stay out of the log window). */
export function assignedChatMessages(slot: HTMLSlotElement | null | undefined): HTMLElement[] {
  if (!slot) return [];
  return slot
    .assignedElements({ flatten: true })
    .filter((n): n is HTMLElement => n instanceof HTMLElement);
}

export function createChatLogVirtualState(): ChatLogVirtualState {
  return { engine: null, keys: new WeakMap(), keySeq: 0, raf: 0 };
}

function messageKey(state: ChatLogVirtualState, el: HTMLElement): string {
  const existing = state.keys.get(el);
  if (existing) return existing;
  const id = el.id.trim();
  const key = id || `vu-chat-msg-${++state.keySeq}`;
  state.keys.set(el, key);
  return key;
}

function estimateChatMessageSize(): number {
  return CHAT_MESSAGE_ESTIMATE;
}

function engineOptions(
  state: ChatLogVirtualState,
  slot: HTMLSlotElement | null | undefined,
  messages: HTMLElement | null,
  autoscroll: boolean,
  nodes: HTMLElement[],
) {
  return {
    count: nodes.length,
    getScrollElement: () => messages,
    estimateSize: estimateChatMessageSize,
    overscan: CHAT_VIRTUAL_OVERSCAN,
    gap: CHAT_MESSAGE_GAP,
    anchorTo: autoscroll ? ("end" as const) : ("start" as const),
    followOnAppend: autoscroll,
    getItemKey: (index: number) => {
      const node = nodes[index];
      return node ? messageKey(state, node) : index;
    },
    onChange: () => scheduleChatLogWindow(state, slot, messages),
  };
}

/** Mount or update the log engine from current assigned messages. */
export function syncChatLogVirtualizer(opts: {
  state: ChatLogVirtualState;
  virtualize: boolean;
  autoscroll: boolean;
  messages: HTMLElement | null | undefined;
  slot: HTMLSlotElement | null | undefined;
}): void {
  const messages = opts.messages ?? null;
  if (!opts.virtualize || !messages) {
    teardownChatLogVirtualizer(opts.state, opts.slot, messages);
    return;
  }

  const nodes = assignedChatMessages(opts.slot);
  if (!opts.state.engine) {
    opts.state.engine = new Virtualizer(
      engineOptions(opts.state, opts.slot, messages, opts.autoscroll, nodes),
    );
    opts.state.engine.mount();
  } else if (opts.state.engine.options.count !== nodes.length) {
    opts.state.engine.setOptions({
      count: nodes.length,
      getItemKey: (index: number) => {
        const node = nodes[index];
        return node ? messageKey(opts.state, node) : index;
      },
    });
  }
  applyChatLogWindow(opts.state, opts.slot, messages);
}

/** Clears windowing styles and unmounts the engine. */
export function teardownChatLogVirtualizer(
  state: ChatLogVirtualState,
  slot: HTMLSlotElement | null | undefined,
  messages: HTMLElement | null,
): void {
  if (state.raf) {
    cancelAnimationFrame(state.raf);
    state.raf = 0;
  }
  for (const node of assignedChatMessages(slot)) {
    node.removeAttribute("data-index");
    node.hidden = false;
  }
  if (messages) {
    messages.style.paddingBlockStart = "";
    messages.style.paddingBlockEnd = "";
  }
  state.engine?.unmount();
  state.engine = null;
}

function scheduleChatLogWindow(
  state: ChatLogVirtualState,
  slot: HTMLSlotElement | null | undefined,
  messages: HTMLElement | null,
): void {
  if (state.raf) return;
  state.raf = requestAnimationFrame(() => {
    state.raf = 0;
    applyChatLogWindow(state, slot, messages);
  });
}

/** Hides culled messages, measures visible ones, then pads the scroller to the total size. */
export function applyChatLogWindow(
  state: ChatLogVirtualState,
  slot: HTMLSlotElement | null | undefined,
  messages: HTMLElement | null,
): void {
  const engine = state.engine;
  if (!engine || !messages) return;

  const nodes = assignedChatMessages(slot);
  const items = engine.getVirtualItems();
  const visible = new Set(items.map((item) => item.index));
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]!;
    node.setAttribute("data-index", String(i));
    if (visible.has(i)) {
      node.hidden = false;
      engine.measureElement(node);
    } else {
      node.hidden = true;
    }
  }

  const measured = engine.getVirtualItems();
  const total = engine.getTotalSize();
  const first = measured[0];
  const last = measured[measured.length - 1];
  messages.style.paddingBlockStart = `${first?.start ?? 0}px`;
  messages.style.paddingBlockEnd = `${last ? Math.max(0, total - last.end) : 0}px`;
  engine.settleScroll();
}
