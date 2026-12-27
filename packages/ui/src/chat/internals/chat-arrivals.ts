import { isTyping, leaveTyping } from "../../internals/ai/typing-leave.js";
import { playMoment } from "../../internals/utils/moment.js";
import {
  isExpressiveMotion,
  prefersReducedMotion,
  readMotionDurationMs,
  readMotionEasing,
} from "../../internals/utils/motion.js";
import { staggerEnter } from "../../internals/utils/stagger.js";

/** A message with its reply or typing dots; more at once is a history that loads. */
const MAX_NEW = 3;
/** How far (px) your message rises, when there is room under it. */
const RISE = 56;

type Message = HTMLElement & { from?: string; updateComplete?: Promise<unknown> };

const isYours = (el: Message): boolean =>
  el.localName === "vu-chat-message" && (el.from ?? el.getAttribute("from") ?? "user") === "user";

/**
 * Messages that join the end of the log fade up; yours rises from the composer in expressive
 * themes. Only `transform` and `opacity` move, and never past the end of the scroller, so scroll
 * positions stay as they are.
 */
export class ChatArrivals {
  private _known: Message[] = [];
  /** The composer sent something: the next message is news, also in an empty log. */
  private _sent = false;

  constructor(private readonly _host: HTMLElement) {}

  /** Messages that are there already never play. */
  reset(messages: HTMLElement[]): void {
    this._known = messages;
  }

  sent(): void {
    this._sent = true;
  }

  changed(messages: HTMLElement[], scroller: HTMLElement): void {
    const before = this._known;
    this._known = messages;
    const now = new Set(messages);
    const known = new Set(before);
    if (messages.every((el) => known.has(el))) return;
    const sent = this._sent;
    this._sent = false;
    if ((!before.length && !sent) || prefersReducedMotion()) return;
    if (document.readyState === "loading") return;
    /* Anything else that goes at the same time is another thread, or a message drawn again. */
    const gone = before.filter((el) => !now.has(el));
    const typing = gone.length === 1 && isTyping(gone[0]!) ? gone[0]! : null;
    if (gone.length && !typing) return;
    let end = messages.length;
    while (end && !known.has(messages[end - 1]!)) end -= 1;
    const added = messages.slice(end) as Message[];
    if (!added.length || added.length > MAX_NEW) return;
    void Promise.all(added.map((el) => el.updateComplete)).then(() => {
      if (typing && !isYours(added[0]!)) leaveTyping(typing, scroller, topIn(scroller, added[0]!));
      this._play(added, scroller);
    });
  }

  private _play(added: Message[], scroller: HTMLElement): void {
    const free = Math.max(
      0,
      scroller.getBoundingClientRect().bottom - added.at(-1)!.getBoundingClientRect().bottom,
    );
    const expressive = isExpressiveMotion(this._host);
    const rises = (el: Message) => expressive && isYours(el);
    const replies = added.filter((el) => !rises(el));
    staggerEnter(replies, {
      scope: this._host,
      scale: 1,
      offset: { y: Math.min(expressive ? 8 : 4, free) },
    });
    for (const el of added.filter(rises)) {
      playMoment(
        el,
        [
          {
            transform: `translateY(${Math.min(RISE, free)}px)`,
            opacity: 0,
            easing: readMotionEasing(el, "snap"),
          },
          { transform: "none", opacity: 1 },
        ],
        { durationMs: readMotionDurationMs(el, "moment") },
      );
    }
  }
}

function topIn(scroller: HTMLElement, el: HTMLElement): number {
  return el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
}
