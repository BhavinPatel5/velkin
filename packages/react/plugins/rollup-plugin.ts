/**
 * Rollup plugin for @velkin/react.
 */
import type { Plugin } from "rollup";

function isCoreModule(id: string): boolean {
  const n = id.replace(/\\/g, "/");
  return (
    n.includes("@velkin/ui") || n.includes("node_modules/@velkin/ui") || n.includes("packages/core")
  );
}

export interface VelkinReactPluginOptions {
  treeShake?: boolean;
}

export function velkinReact(options: VelkinReactPluginOptions = {}): Plugin {
  const treeShake = options.treeShake !== false;
  return {
    name: "velkin-react",
    /* Only marks our own modules: the app keeps its own tree-shaking settings. */
    transform(_, id) {
      if (!treeShake) return null;
      if (isCoreModule(id)) return { moduleSideEffects: true };
      return null;
    },
  };
}
