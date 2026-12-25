import fs from "node:fs";
import path from "node:path";

/** Full names (`ion:add`) of every icon that ships inside `@velkin/ui`. */
export function readBundledIconNames(iconFolder) {
  const read = (file) => JSON.parse(fs.readFileSync(path.join(iconFolder, file), "utf8"));
  const chunks = [read("library-icons.json"), read("common-icons.json")];
  const sets = [read("ion-local.json"), ...chunks.flatMap(Object.values)];
  const names = sets.flatMap(({ prefix, icons }) =>
    Object.keys(icons).map((name) => `${prefix}:${name}`),
  );
  return [...new Set(names)].sort();
}
