import type {
  VuComboboxFilteredRow,
  VuComboboxOption,
  VuComboboxValue,
} from "../combobox.types.js";

export type ComboboxOptionsHost = {
  options: VuComboboxOption[];
  searchable: boolean;
  query: string;
  multiple: boolean;
  filteredOptions: VuComboboxFilteredRow[];
  selectedItems: VuComboboxOption[];
  value: VuComboboxValue;
  addOption?: boolean;
  /** The user is typing: the field shows `query`, also when it is empty. */
  editing?: boolean;
  /** While true, a `value` with no matching option is kept pending instead of being cleared. */
  loading?: boolean;
  /** What is known of each key in `value`: `waiting` ones were set before there were options. */
  keyStates: Map<string, "waiting" | "matched">;
  requestUpdate: () => void;
};

/** Returns the committed value for an option row. */
export function getOptionValue(option: VuComboboxOption): unknown {
  if (typeof option === "string") return option;
  if (option.value != null) return option.value;
  if (option.label != null) return String(option.label);
  return option;
}

/** Returns the display label for an option row. */
export function getOptionLabel(option: VuComboboxOption): string {
  if (!option) return "";
  if (typeof option === "string") return option;
  if (option.label != null) return String(option.label);
  if (option.value != null) return String(option.value);
  return JSON.stringify(option);
}

const longestLabels = new WeakMap<VuComboboxOption[], string>();

/** The longest label of all options (not only the filtered ones), so the panel keeps its width. */
export function longestOptionLabel(options: VuComboboxOption[]): string {
  if (!Array.isArray(options)) return "";
  let longest = longestLabels.get(options);
  if (longest === undefined) {
    longest = "";
    for (const option of options) {
      const label = getOptionLabel(option);
      if (label.length > longest.length) longest = label;
    }
    longestLabels.set(options, longest);
  }
  return longest;
}

/** Stable comparable key for an option value. */
export function optionKey(option: VuComboboxOption): string {
  const val = getOptionValue(option);
  return typeof val === "object" ? JSON.stringify(val) : String(val);
}

/** Value shown in the main field input (filter text or closed single-select label). */
export function getFieldInputValue(host: ComboboxOptionsHost): string {
  if (host.query !== "" || host.editing) return host.query;
  if (!host.multiple && host.selectedItems.length > 0) {
    return getOptionLabel(host.selectedItems[0]!);
  }
  return "";
}

/** Rebuilds `filteredOptions` from `options` and the current `query`. */
export function filterOptions(host: ComboboxOptionsHost): void {
  const optionsArray = Array.isArray(host.options) ? host.options : [];

  const makeRow = (option: VuComboboxOption, idx: number): VuComboboxFilteredRow => {
    const label = getOptionLabel(option);
    return { original: option, _idx: idx, label, highlighted: label };
  };

  const next =
    !host.searchable || !host.query.trim()
      ? optionsArray.map(makeRow)
      : optionsArray
          .map(makeRow)
          .filter((row) => String(row.label).toLowerCase().includes(host.query.toLowerCase()));

  if (comboboxFilteredRowsEqual(host.filteredOptions, next)) return;
  host.filteredOptions = next;
}

function comboboxFilteredRowsEqual(
  a: VuComboboxFilteredRow[],
  b: VuComboboxFilteredRow[],
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const left = a[i]!;
    const right = b[i]!;
    if (
      left.original !== right.original ||
      left._idx !== right._idx ||
      left.label !== right.label
    ) {
      return false;
    }
  }
  return true;
}

/**
 * Options that match `keys`, plus chosen items that are no longer in `options`: a field the user
 * types in can load new options per query, and a choice must outlive the query that found it.
 * Without a filter input, new options are a new set of choices, as in a native `<select>`.
 */
function resolveSelection(host: ComboboxOptionsHost, keys: string[]): VuComboboxOption[] {
  const optionsArray = Array.isArray(host.options) ? host.options : [];
  const wanted = new Set(keys);
  const matched = optionsArray.filter((opt) => wanted.has(optionKey(opt)));
  if (!host.searchable && !host.addOption) return matched;

  const found = new Set(matched.map(optionKey));
  const kept = host.selectedItems.filter((item) => {
    const key = optionKey(item);
    return wanted.has(key) && !found.has(key);
  });
  if (kept.length === 0) return matched;
  return [...matched, ...kept].sort(
    (a, b) => keys.indexOf(optionKey(a)) - keys.indexOf(optionKey(b)),
  );
}

/** Keys of `value` that no list of options had yet. */
export function waitingKeys(host: Pick<ComboboxOptionsHost, "keyStates">): string[] {
  return [...host.keyStates].filter(([, state]) => state === "waiting").map(([key]) => key);
}

/** Syncs `selectedItems` from the external `value` prop and `options`. */
export function syncSelectedItemsWithValue(host: ComboboxOptionsHost): void {
  const optionsArray = Array.isArray(host.options) ? host.options : [];
  const isEmptyMulti = host.multiple && Array.isArray(host.value) && host.value.length === 0;

  if (host.value == null || host.value === "" || isEmptyMulti) {
    host.keyStates.clear();
    if (host.selectedItems.length > 0) host.selectedItems = [];
    if (host.multiple) {
      if (!Array.isArray(host.value) || host.value.length > 0) host.value = [];
    } else if (host.value !== "") {
      host.value = "";
    }
    return;
  }

  if (host.multiple && typeof host.value === "string") {
    try {
      const parsed = JSON.parse(host.value) as unknown;
      if (Array.isArray(parsed)) host.value = parsed as string[];
    } catch {}
  }

  const keys = (Array.isArray(host.value) ? host.value : [host.value]).map(String);
  const matched = resolveSelection(host, keys);
  const found = new Set(matched.map(optionKey));
  const early = optionsArray.length === 0 || !!host.loading;
  const states: typeof host.keyStates = new Map();
  for (const key of keys) {
    const state = found.has(key) ? "matched" : (host.keyStates.get(key) ?? (early && "waiting"));
    if (state) states.set(key, state);
  }
  host.keyStates = states;

  // Async options: keep the requested value pending until options arrive (re-resolved when
  // `options` / `loading` change) instead of wiping it to "" / [].
  if (early) {
    const next = host.multiple ? matched : matched.slice(0, 1);
    if (
      next.length !== host.selectedItems.length ||
      next.some((o, i) => o !== host.selectedItems[i])
    ) {
      host.selectedItems = next;
    }
    return;
  }

  /* A saved value that the first list does not have, such as one page of a server list, stays
     chosen under its own name. */
  matched.push(...waitingKeys(host).filter((key) => !found.has(key)));

  if (host.multiple) {
    host.selectedItems = matched;
    host.value = host.selectedItems.map((opt) => String(getOptionValue(opt))) as VuComboboxValue;
  } else {
    const selectedOption = matched[0];
    host.selectedItems = selectedOption ? [selectedOption] : [];
    host.value = selectedOption ? (String(getOptionValue(selectedOption)) as VuComboboxValue) : "";
  }
}

function isNamed(option: VuComboboxOption, text: string): boolean {
  const names = [getOptionLabel(option), String(getOptionValue(option) ?? "")];
  return names.some((name) => name.toLowerCase() === text.toLowerCase());
}

/** Whether the user can add the current filter string as a new option. */
export function canAddOption(host: ComboboxOptionsHost & { addOption: boolean }): boolean {
  if (!host.addOption) return false;
  const q = host.query.trim();
  if (!q) return false;
  const optionsArray = Array.isArray(host.options) ? host.options : [];
  return !optionsArray.some((opt) => isNamed(opt, q));
}

/**
 * Row to highlight for the typed text: the first match, or none while Enter would add the text,
 * so the highlight always says what Enter does.
 */
export function rowForQuery(
  host: ComboboxOptionsHost & { addOption: boolean; headerRows: number },
): number {
  if (host.filteredOptions.length === 0 || canAddOption(host)) return -1;
  const q = host.query.trim();
  const named =
    host.addOption && q ? host.filteredOptions.findIndex((row) => isNamed(row.original, q)) : 0;
  return host.headerRows + Math.max(0, named);
}
