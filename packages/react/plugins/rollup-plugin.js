// plugins/rollup-plugin.ts
function isCoreModule(id) {
  const n = id.replace(/\\/g, "/");
  return n.includes("@velkin/ui") || n.includes("node_modules/@velkin/ui") || n.includes("packages/core");
}
function velkinReact(options = {}) {
  const treeShake = options.treeShake !== false;
  return {
    name: "velkin-react",
    /* Only marks our own modules: the app keeps its own tree-shaking settings. */
    transform(_, id) {
      if (!treeShake) return null;
      if (isCoreModule(id)) return { moduleSideEffects: true };
      return null;
    }
  };
}
export {
  velkinReact
};
