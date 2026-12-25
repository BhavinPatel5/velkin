/**
 * Vite plugin for @velkin/react.
 */
import type { Plugin } from "vite";
import { autoImportPlugin } from "./auto-import-plugin.js";

const VELKIN_UI_PACKAGE_RE = /[/\\]packages[/\\](core|react)[/\\]/;

export interface VelkinReactPluginOptions {
  /** Package to import the components from. Default: `@velkin/react`. */
  resolverOptions?: { packageName?: string };
  /** Write `components.d.ts`, the types for components without an import. Default: `true`. */
  dts?: boolean;
  treeShake?: boolean;
}

function reactConfigPlugin(treeShake = true): Plugin {
  return {
    name: "velkin-react",
    config() {
      if (!treeShake) return {};
      return {
        optimizeDeps: { exclude: ["@velkin/ui", "@velkin/react"] },
      };
    },
    /* Only marks our own modules: the app keeps its own tree-shaking settings. */
    transform(_, id) {
      if (!treeShake) return null;
      const n = id.replace(/\\/g, "/");
      const own =
        n.includes("@velkin/ui") || n.includes("@velkin/react") || VELKIN_UI_PACKAGE_RE.test(n);
      return own ? { moduleSideEffects: true } : null;
    },
  };
}

export function velkinReact(options: VelkinReactPluginOptions = {}): Plugin[] {
  const treeShake = options.treeShake !== false;
  return [
    reactConfigPlugin(treeShake),
    autoImportPlugin(options.resolverOptions ?? {}, options.dts !== false),
  ];
}
