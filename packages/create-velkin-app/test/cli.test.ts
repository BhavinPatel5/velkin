// @vitest-environment node
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";

const cli = path.resolve(import.meta.dirname, "../cli.js");
let cwd = "";

beforeEach(() => {
  cwd = mkdtempSync(path.join(tmpdir(), "velkin-create-"));
});
afterEach(() => rmSync(cwd, { recursive: true, force: true }));

const run = (...args: string[]) =>
  spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8" });

const nameOf = (dir: string): string =>
  (JSON.parse(readFileSync(path.join(cwd, dir, "package.json"), "utf8")) as { name: string }).name;

it.each([
  ["My App", "my-app"],
  ["_Café (2)", "cafe-2"],
  ["app.web", "app.web"],
  ["日本", "velkin-vite-app"],
])("gives the folder %j the package name %s", (folder, name) => {
  expect(run(folder, "--template", "vite").status).toBe(0);
  expect(nameOf(folder)).toBe(name);
});

it.each(["next", "vite", "vue"])("adds a .gitignore to the %s app", (template) => {
  expect(run("app", `--template=${template}`).status).toBe(0);
  const lines = readFileSync(path.join(cwd, "app/.gitignore"), "utf8").split("\n");
  expect(lines).toEqual(expect.arrayContaining(["node_modules", ".env", "dist"]));
  expect(existsSync(path.join(cwd, "app/gitignore"))).toBe(false);
});

it("keeps a .gitignore that is already there", () => {
  mkdirSync(path.join(cwd, "app"));
  writeFileSync(path.join(cwd, "app/.gitignore"), "mine\n");
  expect(run("app", "--force").status).toBe(0);
  expect(readFileSync(path.join(cwd, "app/.gitignore"), "utf8")).toBe("mine\n");
});

it.each([
  [["app", "--template"]],
  [["app", "--template="]],
  [["app", "--template", "--force"]],
  [["app", "--pm"]],
  [["My", "App"]],
])("rejects %j", (args) => {
  const result = run(...args);
  expect(result.status).toBe(1);
  expect(result.stderr).not.toBe("");
  expect(existsSync(path.join(cwd, "app"))).toBe(false);
});
