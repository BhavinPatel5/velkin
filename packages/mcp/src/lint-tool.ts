import { readFileSync, existsSync, realpathSync } from "node:fs";
import { isAbsolute, relative, resolve } from "node:path";
import { withVelkinMcpMeta } from "./mcp-response-meta.js";
import { McpErrorCode, mcpToolErr } from "./mcp-tool-errors.js";
import { getVelkinComponentDocs, type ComponentDocumentation } from "./docs.js";
import { findVelkinTags, type TagAttribute } from "./markup-scan.js";
import { parseExpectedValues } from "./validate-tool.js";

export type LintRequest = {
  code?: string | null;
  filePath?: string | null;
  framework?: "react" | "vue" | "lit" | null;
};

export type LintFinding = {
  ruleId: string;
  severity: "info" | "warning" | "error";
  message: string;
  line?: number;
  snippet?: string;
  fixSuggestion?: string;
};

/** Props that set how a component looks. Each exists only on some components. */
const APPEARANCE_PROPS = ["variant", "color", "tone", "size", "radius", "pill"];

/** The prop an attribute sets, in lower case: `:label-placement` → `labelplacement`. */
function propKey(name: string): string {
  return name
    .replace(/^(v-bind:|[:.?])/, "")
    .replace(/-/g, "")
    .toLowerCase();
}

/** The text an attribute always has, or null when it is computed or has no value. */
function staticText({ name, value }: TagAttribute): string | null {
  const quoted = /^(["'])([^]*)\1$/.exec(value)?.[2];
  const isExpression = quoted === undefined || /^(v-bind:|[:.?@])/.test(name);
  if (!isExpression) return /\$\{|\{\{/.test(quoted) ? null : quoted;
  const expression = quoted ?? /^\$?\{([^]*)\}$/.exec(value)?.[1] ?? "";
  return /^\s*(["'`])([^"'`$\\]*)\1\s*$/.exec(expression)?.[2] ?? null;
}

/** Is the file in `root`, also after following links? */
function isInside(root: string, file: string): boolean {
  const path = relative(realpathSync(root), existsSync(file) ? realpathSync(file) : file);
  return path !== "" && !isAbsolute(path) && path.split(/[\\/]/)[0] !== "..";
}

/** `root` is the only folder `filePath` may read from; without it, no file is read at all. */
export function handleVelkinLint(req: LintRequest, root?: string) {
  try {
    let sourceCode = req.code ?? "";
    let fileCtx = "raw input";

    if (req.filePath) {
      const absPath = resolve(root ?? ".", req.filePath);
      /* The same answer for every other path, so it does not tell which files exist. */
      if (!root || !isInside(root, absPath)) {
        return mcpToolErr(
          McpErrorCode.DOCS_READ_FAILED,
          root
            ? "filePath must be inside the folder the server runs in. Pass the source as `code` instead."
            : "filePath is not available on a remote server. Pass the source as `code` instead.",
          { filePath: req.filePath },
        );
      }
      if (!existsSync(absPath)) {
        return mcpToolErr(
          McpErrorCode.DOCS_READ_FAILED,
          `File not found at path: ${req.filePath}`,
          { filePath: req.filePath },
        );
      }
      sourceCode = readFileSync(absPath, "utf8");
      fileCtx = req.filePath;
    }

    if (!sourceCode.trim()) {
      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              withVelkinMcpMeta(
                {
                  file: fileCtx,
                  findings: [],
                  message: "No source code provided or file is empty.",
                },
                { truthLayer: "authoritative" },
              ),
              null,
              2,
            ),
          },
        ],
      };
    }

    const findings: LintFinding[] = [];
    const lines = sourceCode.split("\n");

    const tags = findVelkinTags(sourceCode);
    const lineStarts = lines.reduce<number[]>(
      (starts, line) => {
        starts.push((starts.at(-1) ?? 0) + line.length + 1);
        return starts;
      },
      [0],
    );
    const lineAt = (index: number) => {
      let low = 0;
      let high = lines.length;
      while (high - low > 1) {
        const middle = (low + high) >> 1;
        if (lineStarts[middle]! <= index) low = middle;
        else high = middle;
      }
      return low + 1;
    };
    const at = (index: number) => ({
      line: lineAt(index),
      snippet: lines[lineAt(index) - 1]!.trim().slice(0, 200),
    });

    // 1. Rule: Avoid Root Barrel Imports
    // Matches: import { ... } from "@velkin/react" or "@velkin/vue" or "@velkin/ui"
    const rootImportRegex = /import\s+{[^}]{1,2000}}\s+from\s+['"](@velkin\/(?:react|vue|ui))['"]/g;
    for (const match of sourceCode.matchAll(rootImportRegex)) {
      const pkg = match[1];
      findings.push({
        ruleId: "no-root-barrel-imports",
        severity: "warning",
        message: `Root barrel import detected from "${pkg}". Root imports increase bundle size and can lead to build issues.`,
        ...at(match.index),
        fixSuggestion: `Import individual components from subpaths, e.g. import { VuButton } from "${pkg}/button";`,
      });
    }

    // 2. Rule: Event Handler Mismatch (Native vs onVu*)
    // React: <VuInput onChange={...} />, Vue: <VuInput @change="..." />, HTML: <vu-input onchange="..." />
    const fieldTag =
      /^(Vu(Input|Switch|Checkbox|Slider|Range|Combobox|Otp|ColorPicker)|vu-(input|switch|checkbox|slider|range|combobox|otp|color-picker))$/;
    for (const tag of tags) {
      if (!fieldTag.test(tag.name)) continue;
      for (const { name, index } of tag.attributes) {
        if (/^on(Change|Input)$/.test(name)) {
          findings.push({
            ruleId: "use-vu-events-react",
            severity: "error",
            message: `Velkin component "${tag.name}" uses native handler "${name}". Custom elements map their change/input events to "onVuChange".`,
            ...at(index),
            fixSuggestion: `Replace "${name}" with "onVuChange".`,
          });
        } else if (/^(@|v-on:|on)(change|input)(\.|$)/.test(name)) {
          findings.push({
            ruleId: "use-vu-events-vue-html",
            severity: "error",
            message: `Velkin component "${tag.name}" uses standard event listener "${name}". Use Velkin custom events (e.g. "@vu-change" in Vue, or addEventListener("vu-change", …) in plain HTML).`,
            ...at(index),
            fixSuggestion: name.startsWith("on")
              ? `Remove "${name}" and listen with element.addEventListener("vu-change", (event) => event.detail.value).`
              : `Replace "${name}" with "@vu-change".`,
          });
        }
      }
    }

    // 3. Rule: Custom Event Payload target.value Access
    // Matches handlers like onVuChange={e => e.target.value} or onVuChange={(event) => event.target.value}
    for (const tag of tags) {
      for (const { name, value, valueIndex } of tag.attributes) {
        if (!/^onVu[A-Z]/.test(name)) continue;
        const paramName = /^{\s*(?:async\s+)?\(?\s*([\w$]+)[^=]*=>/.exec(value)?.[1];
        if (!paramName) continue;
        const access = [...value.matchAll(/(?<![\w$.])([\w$]+)\.target\.value/g)].find(
          (m) => m[1] === paramName,
        );
        if (!access) continue;
        findings.push({
          ruleId: "use-event-detail-value",
          severity: "error",
          message: `Velkin React wrapper events are custom events. Value properties exist on "${paramName}.detail.value" instead of "${paramName}.target.value".`,
          ...at(valueIndex + access.index),
          fixSuggestion: `Change "${paramName}.target.value" to "String(${paramName}.detail.value)".`,
        });
      }
    }

    // 4. Rule: Missing label on known fields
    const labelAttribute = /^(\.\.\.|v-bind|(:|v-bind:|\.)?(label|aria-?label(ledby)?))$/i;
    for (const tag of tags) {
      if (!/^Vu(Input|Checkbox|Switch)$/.test(tag.name) || tag.end === null) continue;
      if (tag.attributes.some((a) => labelAttribute.test(a.name))) continue;
      if (tag.attributes.some((a) => a.name === "type" && /hidden/.test(a.value))) continue;
      const selfClosing = sourceCode[tag.end - 2] === "/";
      const after = selfClosing ? "" : sourceCode.slice(tag.end, tag.end + 2000);
      const close = after.indexOf(`</${tag.name}>`);
      const content = close === -1 ? "" : after.slice(0, close).trim();
      if (/slot=(["'])label\1|#label\b|v-slot:label\b/.test(content)) continue;
      findings.push({
        ruleId: "no-missing-required-props",
        severity: "warning",
        message: content
          ? `${tag.name} does not show the content between its tags. Without the "label" prop it has no visible label and is inaccessible.`
          : `${tag.name} is missing the required "label" prop. Without a label, this component is inaccessible.`,
        line: lineAt(tag.index),
        snippet: sourceCode.slice(tag.index, tag.end).slice(0, 80).trim(),
        fixSuggestion: /^[^<>{}]+$/.test(content)
          ? `Move the text into the prop: <${tag.name} label=${JSON.stringify(content)} ... />.`
          : `Add label="..." to <${tag.name} ... />.`,
      });
    }

    // 5. Rule: Pro components used without a tier comment
    // Flag @velkin/ui-pro imports without @velkin-pro comment
    const proImportRegex = /import\s+{[^}]{1,2000}}\s+from\s+['"]@velkin\/ui-pro[^'"]*['"]/g;
    if (!/\/\/\s*@velkin-pro/i.test(sourceCode)) {
      for (const match of sourceCode.matchAll(proImportRegex)) {
        findings.push({
          ruleId: "no-pro-without-tier-comment",
          severity: "warning",
          message: `Pro component imported from @velkin/ui-pro without a // @velkin-pro comment. Pro components require a production license.`,
          ...at(match.index),
          fixSuggestion: `Add // @velkin-pro comment near the import to acknowledge the license requirement.`,
        });
      }
    }

    // 6. Rule: Inline style overrides on Velkin components
    // Flag style={{ ... }} on Vu* components — should use CSS custom properties instead
    for (const tag of tags) {
      const style = tag.attributes.find((a) => a.name === "style" && /^{\s*{/.test(a.value));
      if (!style || !/^Vu/.test(tag.name)) continue;
      /* Custom properties are the recommended way, so they are fine here. */
      const keys = [...style.value.matchAll(/[{,]\s*(["']?)([\w-]+)\1\s*:/g)].map((m) => m[2]!);
      if (keys.length && keys.every((key) => key.startsWith("--"))) continue;
      findings.push({
        ruleId: "no-inline-style-override",
        severity: "warning",
        message: `Inline style used on <${tag.name}>. Prefer CSS custom properties (--vu-*) for theming Velkin components.`,
        ...at(style.index),
        fixSuggestion: `Replace style={{...}} with CSS custom properties: e.g. style={{ "--vu-button-radius": "4px" } as React.CSSProperties}`,
      });
    }

    // 7. Rule: <form> + Velkin inputs without <VuForm>
    const hasNativeForm = /<form\b/i.test(sourceCode);
    const hasVuInputInForm = /<Vu(Input|Checkbox|Select|Switch|Radio|Combobox)\b/.test(sourceCode);
    const hasVuForm = /<VuForm\b/.test(sourceCode);
    if (hasNativeForm && hasVuInputInForm && !hasVuForm) {
      findings.push({
        ruleId: "prefer-vu-form",
        severity: "warning",
        message: `Velkin input components detected inside a native <form> without <VuForm>. VuForm provides integrated validation, error display, and accessibility.`,
        fixSuggestion: `Replace <form> with <VuForm onVuSubmit={handleSubmit}> from "@velkin/react/form".`,
      });
    }

    const docsByTag = new Map<string, ComponentDocumentation | null>();
    const docsOf = (tagName: string) => {
      if (!docsByTag.has(tagName)) docsByTag.set(tagName, getVelkinComponentDocs(tagName));
      return docsByTag.get(tagName)!;
    };

    // 8. Rule: Prop values and appearance props the component does not have
    for (const tag of tags) {
      const props = docsOf(tag.name)?.api.props;
      if (!props) continue;
      for (const attribute of tag.attributes) {
        const key = propKey(attribute.name);
        const prop = props.find((p) => p.name.toLowerCase() === key);
        if (!prop) {
          if (!APPEARANCE_PROPS.includes(key)) continue;
          const available = APPEARANCE_PROPS.filter((name) => props.some((p) => p.name === name));
          findings.push({
            ruleId: "no-unknown-appearance-prop",
            severity: "error",
            message: `<${tag.name}> has no "${key}" prop, so it does nothing.`,
            ...at(attribute.index),
            fixSuggestion: available.length
              ? `Remove "${key}". Appearance props of this component: ${available.join(", ")}.`
              : `Remove "${key}". This component has no appearance props.`,
          });
          continue;
        }
        const text = staticText(attribute);
        const expected = parseExpectedValues(prop.typeExpanded || prop.type);
        if (text === null || !expected) continue;
        const choices = expected.literals.filter((literal) => typeof literal === "string");
        if (!choices.length || expected.literals.some((literal) => String(literal) === text)) {
          continue;
        }
        if (expected.kinds.includes("number") && text.trim() && !Number.isNaN(Number(text)))
          continue;
        if (expected.kinds.includes("boolean") && /^(true|false|)$/.test(text)) continue;
        findings.push({
          ruleId: "no-invalid-prop-value",
          severity: "error",
          message: `"${text.slice(0, 60)}" is not a value of "${prop.name}" on <${tag.name}>.`,
          ...at(attribute.index),
          fixSuggestion: `Use one of: ${choices.map((choice) => JSON.stringify(choice)).join(", ")}.`,
        });
      }
    }

    // 9. Rule: Experimental components, once each, unless a comment names them
    const acknowledged = new Set(
      [...sourceCode.matchAll(/@experimental-ok\b([^\n]*)/g)].flatMap(([, names]) =>
        (names!.match(/\b(Vu[A-Z]\w*|vu-[\w-]+)/g) ?? []).map((name) => docsOf(name)?.slug),
      ),
    );
    for (const tag of tags) {
      const docs = docsOf(tag.name);
      if (docs?.status !== "experimental" || acknowledged.has(docs.slug)) continue;
      acknowledged.add(docs.slug);
      findings.push({
        ruleId: "no-experimental-component",
        severity: "info",
        message: `<${tag.name}> is experimental: fine to use, but its API may change in a later release.`,
        ...at(tag.index),
        fixSuggestion: `Nothing to change here. Pin the exact Velkin version in package.json. The comment "@experimental-ok: ${docs.tag}" hides this note.`,
      });
    }

    const count = (severity: LintFinding["severity"]) =>
      findings.filter((finding) => finding.severity === severity).length;
    const errors = count("error");

    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            withVelkinMcpMeta(
              {
                file: fileCtx,
                findings,
                ok: errors === 0,
                summary:
                  findings.length === 0
                    ? "✅ Velkin code validation passed. No common errors detected."
                    : `${errors ? "⚠️ Fix the errors" : "✅ No errors"}: ${errors} errors, ${count("warning")} warnings, ${count("info")} notes.`,
              },
              { truthLayer: "authoritative" },
            ),
            null,
            2,
          ),
        },
      ],
    };
  } catch (err) {
    return mcpToolErr(
      McpErrorCode.THEME_GUIDE_FAILED,
      err instanceof Error ? err.message : String(err),
    );
  }
}
