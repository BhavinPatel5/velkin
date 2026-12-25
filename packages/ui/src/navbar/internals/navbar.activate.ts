import type {
  VuNavbarItem,
  VuNavbarItemActivateDetail,
  VuNavbarNavigateDetail,
} from "../navbar.types.js";
import { runNavbarAction } from "./navbar.utils.js";

/** Host surface for item activation and route navigation. */
export type NavbarActivateHost = {
  readonly customEvent: boolean;
  activeRoute: string | null;
  dispatchEvent(event: Event): boolean;
  closeAfterActivate(): void;
};

/** Dispatches vu-navigate and updates activeRoute. */
export function navigateNavbarRoute(host: NavbarActivateHost, route: string): void {
  if (route.startsWith("#") && route.length > 1) {
    // Hash ids are not always valid CSS selectors (`#1-intro`, `#a.b`); look them up by id.
    let target: HTMLElement | null;
    try {
      target = document.getElementById(decodeURIComponent(route.slice(1)));
    } catch {
      target = document.getElementById(route.slice(1));
    }
    target?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  host.dispatchEvent(
    new CustomEvent<VuNavbarNavigateDetail>("vu-navigate", {
      detail: { route },
      bubbles: true,
      composed: true,
    }),
  );
  host.activeRoute = route;
}

/** Runs action, custom event, route, or href activation for a nav item. */
export function activateNavbarItem(
  host: NavbarActivateHost,
  item: VuNavbarItem,
  path: string | null,
  event?: Event,
): void {
  if (item.disabled) return;
  if (item.action) {
    runNavbarAction(item.action, { item, path, host: host as unknown as HTMLElement, event });
    host.closeAfterActivate();
    return;
  }
  if (host.customEvent) {
    host.dispatchEvent(
      new CustomEvent<VuNavbarItemActivateDetail>("vu-activate", {
        detail: { item, path },
        bubbles: true,
        composed: true,
      }),
    );
    host.closeAfterActivate();
    return;
  }
  if (item.route) {
    navigateNavbarRoute(host, item.route);
    host.closeAfterActivate();
    return;
  }
  if (item.href) {
    host.closeAfterActivate();
    return;
  }
  host.closeAfterActivate();
}
