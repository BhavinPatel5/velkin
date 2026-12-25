import type { VuRadioChangeDetail } from "../radio.types.js";

/** Radio surface the change handler reads and mutates. */
export type RadioChangeHost = {
  disabled: boolean;
  readonly: boolean;
  checked: boolean;
  value: string;
  name: string;
  _inputElement?: HTMLInputElement | null;
  uncheckPeers(): void;
  validateInput(): boolean;
  dispatchEvent(event: Event): boolean;
};

type RadioPeerHost = HTMLElement & { name: string; checked: boolean; form?: unknown };

/**
 * Other radios in this radio's group, in DOM order (excluding `host`): members of the
 * enclosing `vu-radio-group`, else same-`name` radios in the same root with the same
 * form owner (native radio-group semantics — two forms never share a group).
 */
export function radioPeers<T extends RadioPeerHost>(host: T): T[] {
  const group = host.closest("vu-radio-group");
  if (group) {
    return Array.from(group.querySelectorAll("vu-radio")).filter(
      (el) => (el as Element) !== host && el.closest("vu-radio-group") === group,
    ) as unknown as T[];
  }

  if (!host.name) return [];
  const root = host.getRootNode();
  const scope = root instanceof Document || root instanceof ShadowRoot ? root : null;
  if (!scope) return [];
  const form = host.form ?? null;
  return Array.from(scope.querySelectorAll("vu-radio")).filter((el) => {
    if ((el as Element) === host) return false;
    const r = el as unknown as RadioPeerHost;
    return r.name === host.name && (r.form ?? null) === form;
  }) as unknown as T[];
}

/** Unchecks other radios with the same name in the group or document scope. */
export function uncheckRadioPeers(host: RadioPeerHost): void {
  for (const el of radioPeers(host)) el.checked = false;
}

/** Syncs `.rdx` classList with checked prop. */
export function updateRadioVisualState(host: {
  checked: boolean;
  shadowRoot: ShadowRoot | null;
}): void {
  const rdx = host.shadowRoot?.querySelector(".rdx");
  if (!rdx) return;
  rdx.classList.toggle("checked", host.checked);
}

/** Handles native `change` on the radio input. */
export function handleRadioChange(host: RadioChangeHost, event: Event): void {
  const target = event.target as HTMLInputElement;

  if (host.disabled || host.readonly) {
    if (host._inputElement) host._inputElement.checked = host.checked;
    event.preventDefault();
    event.stopPropagation();
    return;
  }

  if (!target.checked) return;

  host.uncheckPeers();
  host.checked = true;
  host.validateInput();

  const detail: VuRadioChangeDetail = {
    checked: true,
    value: host.value || undefined,
  };
  host.dispatchEvent(
    new CustomEvent<VuRadioChangeDetail>("vu-change", {
      detail,
      bubbles: true,
      composed: true,
    }),
  );
}
