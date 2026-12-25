/**
 * Rollup plugin for @velkin/vue.
 */
import type { Plugin } from "rollup";

function isCoreModule(id: string): boolean {
  const n = id.replace(/\\/g, "/");
  return (
    n.includes("@velkin/ui") || n.includes("node_modules/@velkin/ui") || n.includes("packages/core")
  );
}

export interface VelkinVuePluginOptions {
  treeShake?: boolean;
}

export function velkinVue(options: VelkinVuePluginOptions = {}): Plugin {
  const treeShake = options.treeShake !== false;
  return {
    name: "velkin-vue",
    /* Only marks our own modules: the app keeps its own tree-shaking settings. */
    transform(_, id) {
      if (!treeShake) return null;
      if (isCoreModule(id)) return { moduleSideEffects: true };
      return null;
    },
  };
}
