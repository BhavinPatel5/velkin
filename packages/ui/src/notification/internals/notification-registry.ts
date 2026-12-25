import type { NotificationApi } from "./notification-api.js";
import type { VuNotification } from "../notification.js";

type ProviderRegistration = {
  api: NotificationApi;
  getHost: () => VuNotification | null;
};

/** Connected providers by id, oldest first; the last one gets the toasts. */
const providers = new Map<string, Set<ProviderRegistration>>();

function currentProvider(providerId: string): ProviderRegistration | null {
  return [...(providers.get(providerId) ?? [])].at(-1) ?? null;
}

/** Hosts of the default provider(s) first, then the named ones. */
function connectedHosts(): Array<VuNotification | null> {
  const defaults = [...(providers.get("") ?? [])];
  const named = [...providers].flatMap(([id, entries]) => (id ? [...entries] : []));
  return [...defaults, ...named].map((entry) => entry.getHost());
}

/** Registers a provider API; empty `providerId` becomes the default route for `notify()`. */
export function registerNotificationProvider(
  providerId: string,
  registration: ProviderRegistration,
): void {
  const entries = providers.get(providerId);
  if (entries) entries.add(registration);
  else providers.set(providerId, new Set([registration]));
}

/** Unregisters a provider when it disconnects; an earlier one with the same id takes over again. */
export function unregisterNotificationProvider(
  providerId: string,
  registration: ProviderRegistration,
): void {
  const entries = providers.get(providerId);
  entries?.delete(registration);
  if (entries?.size === 0) providers.delete(providerId);
}

function warnMissingProvider(toasterId?: string): void {
  if (typeof console === "undefined") return;
  if (toasterId) {
    console.warn(
      `[vu-notification] notify() called with toasterId "${toasterId}" but no matching <vu-notification-provider> is connected.`,
    );
    return;
  }
  console.warn(
    "[vu-notification] notify() called without a default <vu-notification-provider> in the document.",
  );
}

/** Resolves the provider API for a toast payload. */
export function resolveNotificationApi(toasterId?: string): NotificationApi | null {
  if (toasterId) {
    const registration = currentProvider(toasterId);
    if (!registration) warnMissingProvider(toasterId);
    return registration?.api ?? null;
  }
  const [firstId = ""] = providers.keys();
  const registration = currentProvider("") ?? currentProvider(firstId);
  if (!registration) warnMissingProvider();
  return registration?.api ?? null;
}

/** Finds the host that owns a toast id (for close/update without `toasterId`). */
export function findNotificationHostByToastId(id: number): VuNotification | null {
  for (const host of connectedHosts()) {
    if (host?.notifications.some((item) => item.id === id)) return host;
  }
  return null;
}

/** Clears every connected notification provider. */
export function clearAllNotificationProviders(): void {
  for (const host of new Set(connectedHosts())) host?.clearNotifications();
}
