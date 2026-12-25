export type NotificationItemCallbacks = {
  onClose?: () => void;
  onAction?: () => void;
};

const registry = new Map<number, NotificationItemCallbacks>();

/** Stores ephemeral callbacks for a toast id; an omitted one keeps the callback it already has. */
export function setNotificationCallbacks(id: number, callbacks: NotificationItemCallbacks): void {
  const current = registry.get(id);
  registry.set(id, {
    onClose: callbacks.onClose ?? current?.onClose,
    onAction: callbacks.onAction ?? current?.onAction,
  });
}

/** Reads callbacks registered for a toast id. */
export function getNotificationCallbacks(id: number): NotificationItemCallbacks | undefined {
  return registry.get(id);
}

/** Drops callbacks when a toast is removed. */
export function clearNotificationCallbacks(id: number): void {
  registry.delete(id);
}

/** Clears every registered callback. */
export function clearAllNotificationCallbacks(): void {
  registry.clear();
}
