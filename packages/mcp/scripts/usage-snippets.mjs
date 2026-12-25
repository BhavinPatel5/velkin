/** Turns an entry of `examples.mjs` into code for React, Lit and Vue. */

const TAG = /vu-[a-z0-9-]+/g;
const kebab = (name) => name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
const indent = (text, by) => text.replace(/^(?=.)/gm, " ".repeat(by));
const setterOf = (name) => `set${name[0].toUpperCase()}${name.slice(1)}`;
/** Attributes of one element: a text, an expression in braces, or a name alone. */
const ATTRIBUTE = /([A-Za-z][\w-]*)(?:=(?:"([^"]*)"|\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}))?/g;
const OPENING =
  /<([a-z][\w-]*)((?:\s+[A-Za-z][\w-]*(?:=(?:"[^"]*"|\{(?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*\}))?)*)(\s*)(\/?)>/g;

/** Rewrites every attribute with `write(name, text, expression)`. */
function mapAttributes(
  body,
  write,
  close = (tag, attributes, space) => `<${tag}${attributes}${space}/>`,
) {
  return body.replace(OPENING, (_, tag, attributes, space, selfClosing) => {
    const written = attributes.replace(ATTRIBUTE, (__, name, text, expression) =>
      write(name, text, expression),
    );
    return selfClosing ? close(tag, written, space) : `<${tag}${written}${space}>`;
  });
}

/** `setOpen(false)` as an assignment to `target("open")`. */
function assignments(code, state, target) {
  let result = code;
  for (const name of Object.keys(state)) {
    result = result.replace(
      new RegExp(`${setterOf(name)}\\(((?:[^()]|\\([^()]*\\))*)\\)`, "g"),
      (_, value) => `(${target(name)} = ${value})`,
    );
  }
  return result;
}

/**
 * @param {{ body: string; setup?: string; state?: Record<string, string>; imports?: Record<string, string>; note?: string }} example
 * @param {string} own Tag of the component the example is for.
 * @param {(tag: string) => { react: { name: string; from: string } | null; lit: string; vue: { name: string; from: string } | null }} find
 */
export function usageSnippets(example, own, find) {
  const { body, setup = "", state = {}, imports = {}, note } = example;
  const tags = [...new Set(body.match(TAG))].sort();
  const types = [...new Set(setup.match(/(?<=: )(?:Vu|Table|Scheduler|Iterator)[A-Z]\w*/g))];
  const others = Object.entries(imports).map(
    ([name, from]) => `import { ${name} } from "${from}";`,
  );
  const main = find(own);
  const typeImport = types.length
    ? [`import type { ${types.join(", ")} } from "${main.lit}";`]
    : [];
  const lines = (...parts) => parts.flat().filter(Boolean).join("\n");
  const comment = note ? `// ${note}` : "";

  const react = () => {
    const wrappers = tags.map((tag) => [tag, find(tag).react]);
    if (wrappers.some(([, wrapper]) => !wrapper)) return null;
    const byPath = new Map();
    for (const [, { name, from }] of wrappers)
      byPath.set(from, [...(byPath.get(from) ?? []), name]);
    if (types.length) byPath.get(main.react.from)?.push(...types.map((name) => `type ${name}`));
    const names = new Map(wrappers.map(([tag, { name }]) => [tag, name]));
    const jsx = body.replace(/(<\/?)(vu-[\w-]+)/g, (_, start, tag) => `${start}${names.get(tag)}`);
    const states = Object.entries(state).map(
      ([name, value]) => `  const [${name}, ${setterOf(name)}] = useState(${value});`,
    );
    const several =
      /^<\/|^<[\w-]+/gm.test(body) &&
      body.split("\n").filter((line) => /^<(?!\/)/.test(line)).length > 1;
    const element = several ? `<>\n${indent(jsx, 2)}\n</>` : jsx;
    return lines(
      states.length ? 'import { useState } from "react";' : "",
      [...byPath].map(([from, list]) => `import { ${list.join(", ")} } from "${from}";`),
      others,
      comment || setup ? "\n" : "",
      comment,
      setup,
    ).concat(
      `\n\nexport function Demo() {\n`,
      states.length ? `${states.join("\n")}\n` : "",
      element.includes("\n") ? `  return (\n${indent(element, 4)}\n  );` : `  return ${element};`,
      "\n}",
    );
  };

  const lit = () => {
    const values = (code) => {
      let result = assignments(code, state, (name) => `this.${name}`);
      for (const name of Object.keys(state)) {
        result = result.replace(new RegExp(`(?<![\\w.])${name}(?!\\w)`, "g"), `this.${name}`);
      }
      return result;
    };
    const html = mapAttributes(
      body,
      (name, text, expression) => {
        if (text !== undefined) return `${name.toLowerCase()}="${text}"`;
        if (expression === undefined) return name.toLowerCase();
        return /^on[A-Z]/.test(name)
          ? `@${kebab(name).slice(3)}=\${${values(expression)}}`
          : `.${name}=\${${values(expression)}}`;
      },
      (tag, attributes, space) => `<${tag}${attributes}${space.replace(/ $/, "")}></${tag}>`,
    );
    const states = Object.entries(state).map(([name, value]) => `@state() ${name} = ${value};`);
    return lines(
      tags
        .map((tag) => `import "${find(tag).lit}";`)
        .filter((line, i, all) => all.indexOf(line) === i),
      typeImport,
      others,
      comment || setup ? "\n" : "",
      comment,
      setup,
      states.length ? `\n// In your LitElement:\n${states.join("\n")}` : "",
    ).concat(`\n\n// Lit template:\nhtml\`${html}\``);
  };

  const vue = () => {
    const wrappers = new Map(tags.map((tag) => [tag, find(tag).vue]));
    const quoted = (code) => assignments(code, state, (name) => name).replaceAll('"', "'");
    const html = mapAttributes(body, (name, text, expression) => {
      if (text !== undefined) return `${name}="${text}"`;
      if (expression === undefined) return name;
      return /^on[A-Z]/.test(name)
        ? `@${kebab(name).slice(3)}="${quoted(expression)}"`
        : `:${name}="${quoted(expression)}"`;
    }).replace(
      /(<\/?)(vu-[\w-]+)/g,
      (_, start, tag) => `${start}${wrappers.get(tag)?.name ?? tag}`,
    );
    const states = Object.entries(state).map(([name, value]) => `const ${name} = ref(${value});`);
    return `<script setup lang="ts">\n${lines(
      states.length ? 'import { ref } from "vue";' : "",
      tags.map((tag) => {
        const wrapper = wrappers.get(tag);
        return wrapper
          ? `import ${wrapper.name} from "${wrapper.from}";`
          : `import "${find(tag).lit}";`;
      }),
      typeImport,
      others,
      setup || states.length || comment ? "\n" : "",
      comment,
      setup,
      states,
    )}\n</script>\n\n<template>\n${indent(html, 2)}\n</template>`.replace(/\n{3,}/g, "\n\n");
  };

  return {
    react: react()?.replace(/\n{3,}/g, "\n\n") ?? null,
    lit: lit().replace(/\n{3,}/g, "\n\n"),
    vue: vue(),
  };
}
