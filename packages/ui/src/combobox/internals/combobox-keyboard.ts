import type { CloseReason } from "../../internals/controllers/popover-controller.js";
import type { VuComboboxOption } from "../combobox.types.js";
import { emitComboboxAdd } from "./combobox-events.js";
import {
  canAddOption,
  filterOptions,
  getOptionValue,
  rowForQuery,
  type ComboboxOptionsHost,
} from "./combobox-options.js";
import { selectOption, toggleSelectAll, type ComboboxSelectionHost } from "./combobox-selection.js";
import { isComposingKey } from "../../internals/utils/composition.js";

export type ComboboxListVirtualizer = {
  scrollToIndex: (index: number, options?: { align?: "start" | "center" | "end" | "auto" }) => void;
};

export type ComboboxKeyboardHost = ComboboxSelectionHost & {
  addOption: boolean;
  searchable: boolean;
  activeIndex: number;
  keyboardActive: boolean;
  headerRows: number;
  rowEls: NodeListOf<HTMLElement>;
  searchInputEl: HTMLInputElement | undefined;
  readonly: boolean;
  commitDropdownEnter: () => void;
  getListVirtualizer?: () => ComboboxListVirtualizer | undefined;
};

/** Resolves keyboard highlight to select-all / option semantics. */
export function getOptionByActiveIndex(
  host: ComboboxKeyboardHost,
): { kind: "select-all" | "option"; optionIndex?: number } | null {
  if (!host.open) return null;
  const idx = host.activeIndex;
  if (idx < 0) return null;

  if (host.headerRows > 0 && idx === 0) {
    return { kind: "select-all" };
  }

  const optionIndex = idx - host.headerRows;
  if (optionIndex >= 0 && optionIndex < host.filteredOptions.length) {
    return { kind: "option", optionIndex };
  }
  return null;
}

/** Commits keyboard highlight on Enter. */
export function commitDropdownEnter(host: ComboboxKeyboardHost): void {
  const target = getOptionByActiveIndex(host);
  if (!target) return;

  if (target.kind === "select-all") {
    toggleSelectAll(host);
    return;
  }
  if (target.kind === "option" && typeof target.optionIndex === "number") {
    selectOption(host, host.filteredOptions[target.optionIndex]!.original);
    host.query = "";
    host.emitQueryChanged();
  }
}

/** Scrolls the highlighted row into view in the listbox scroller. */
export function scrollActiveItemIntoView(host: ComboboxKeyboardHost): void {
  const optionIndex = host.activeIndex - host.headerRows;
  const engine = host.getListVirtualizer?.();
  if (engine && optionIndex >= 0) {
    engine.scrollToIndex(optionIndex, { align: "auto" });
    return;
  }
  const rows = Array.from(host.rowEls);
  const active = rows.find((r) => Number(r.dataset.rowIndex) === host.activeIndex);
  active?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
}

/**
 * Tab / Shift+Tab while the popup is open: close it and let the browser move focus
 * (APG combobox; never `preventDefault`, or keyboard users are trapped — WCAG 2.1.2).
 * The highlighted option is not committed, so tabbing through the field never changes the value.
 */
function closeOnTab(host: { open: boolean; dropdownPopover: { closeForTab: () => void } }): void {
  if (host.open) host.dropdownPopover.closeForTab();
}

/** Moves roving highlight on Arrow/Home/End from the input wrapper. */
export function handleComboboxKeydown(
  host: ComboboxKeyboardHost & {
    dropdownPopover: {
      openPopover: () => void;
      closePopover: (reason?: CloseReason) => Promise<void>;
      closeForTab: () => void;
    };
  },
  event: KeyboardEvent,
): void {
  if (isComposingKey(event)) return;
  /* Space acts like Enter: a select-only field has no text to type it into. */
  const key = event.key === " " ? "Enter" : event.key;

  if (key === "Tab") {
    closeOnTab(host);
    return;
  }
  host.keyboardActive = true;
  if (!host.open && (key === "ArrowDown" || key === "ArrowUp" || key === "Enter")) {
    host.dropdownPopover.openPopover();
    event.preventDefault();
    return;
  }
  if (!host.open) return;

  const minIndex = 0;
  const maxIndex = host.headerRows + Math.max(0, host.filteredOptions.length) - 1;
  /* Typing passes through here too, and must not highlight a row. */
  if (key === "Enter" && host.activeIndex < minIndex) host.activeIndex = minIndex;

  if (key === "ArrowDown") {
    const was = host.activeIndex < minIndex ? minIndex : host.activeIndex;
    host.activeIndex = was >= maxIndex ? minIndex : was + 1;
    scrollActiveItemIntoView(host);
    event.preventDefault();
    return;
  }
  if (key === "ArrowUp") {
    const was = host.activeIndex < minIndex ? minIndex : host.activeIndex;
    host.activeIndex = was <= minIndex ? maxIndex : was - 1;
    scrollActiveItemIntoView(host);
    event.preventDefault();
    return;
  }
  if (key === "Enter") {
    event.preventDefault();
    event.stopPropagation();
    commitDropdownEnter(host);
    return;
  }
  if (key === "Escape") {
    // Select-only mode: the popover controller's window Escape handler cannot see focus
    // inside this shadow root, so close here regardless of `readonly`.
    event.preventDefault();
    event.stopPropagation();
    void host.dropdownPopover.closePopover("escape");
    return;
  }
  if (host.readonly) return;
  if (key === "Home") {
    host.activeIndex = minIndex;
    scrollActiveItemIntoView(host);
    event.preventDefault();
    return;
  }
  if (key === "End") {
    host.activeIndex = Math.max(minIndex, maxIndex);
    scrollActiveItemIntoView(host);
    event.preventDefault();
  }
}

/** Field-input key handler (Enter + arrow handoff into the listbox). */
export function handleSearchKeydown(
  host: ComboboxKeyboardHost & {
    dropdownPopover: {
      openPopover: () => void;
      closePopover: (reason?: CloseReason) => Promise<void>;
      closeForTab: () => void;
    };
  },
  e: KeyboardEvent,
): void {
  if (isComposingKey(e)) return;
  const { key } = e;
  if (key === "Tab") {
    closeOnTab(host);
    return;
  }
  if (key === "Enter") {
    e.preventDefault();
    e.stopPropagation();
    if (!getOptionByActiveIndex(host) && canAddOption(host)) {
      emitComboboxAdd(host, host.query.trim());
      host.query = "";
      host.editing = false;
      host.emitQueryChanged();
      filterOptions(host);
      return;
    }
    commitDropdownEnter(host);
    return;
  }
  if (key === "ArrowDown" || key === "ArrowUp") {
    e.preventDefault();
    e.stopPropagation();
    if (!host.open) {
      if (!host.readonly && !host.disabled) host.dropdownPopover.openPopover();
      return;
    }
    const minIndex = 0;
    const maxIndex = host.headerRows + Math.max(0, host.filteredOptions.length) - 1;
    const dir = key === "ArrowUp" ? -1 : 1;
    if (host.activeIndex < minIndex) {
      /* Down starts at the first option, not at "Select All". */
      host.activeIndex = dir < 0 ? maxIndex : Math.min(host.headerRows, maxIndex);
    } else {
      host.activeIndex =
        host.activeIndex + dir < minIndex
          ? maxIndex
          : host.activeIndex + dir > maxIndex
            ? minIndex
            : host.activeIndex + dir;
    }
    scrollActiveItemIntoView(host);
  }
  if (key === "Escape" && host.open) {
    e.preventDefault();
    e.stopPropagation();
    void host.dropdownPopover.closePopover("escape");
  }
}

/** Focuses search or the first selected option when the panel opens. */
export function focusOnOpen(
  host: ComboboxKeyboardHost & ComboboxOptionsHost & { selectedItems: VuComboboxOption[] },
): void {
  const search = host.searchInputEl;
  if (search) {
    if (document.activeElement !== search) requestAnimationFrame(() => search.focus());
    // First option row (not "Select All"), so Enter after typing commits the first match.
    host.activeIndex = rowForQuery(host);
    scrollActiveItemIntoView(host);
    return;
  }

  let optionIdx = 0;
  if (host.selectedItems.length > 0) {
    const firstSelVal = getOptionValue(host.selectedItems[0]!);
    const idxInFiltered = host.filteredOptions.findIndex(
      ({ original }) => getOptionValue(original) === firstSelVal,
    );
    if (idxInFiltered >= 0) optionIdx = idxInFiltered;
  }
  host.activeIndex = host.headerRows + optionIdx;
  scrollActiveItemIntoView(host);
}
