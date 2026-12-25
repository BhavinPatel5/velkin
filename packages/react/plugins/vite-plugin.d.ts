import { Plugin } from 'vite';

/**
 * Vite plugin for @velkin/react.
 */

interface VelkinReactPluginOptions {
    /** Package to import the components from. Default: `@velkin/react`. */
    resolverOptions?: {
        packageName?: string;
    };
    /** Write `components.d.ts`, the types for components without an import. Default: `true`. */
    dts?: boolean;
    treeShake?: boolean;
}
declare function velkinReact(options?: VelkinReactPluginOptions): Plugin[];

export { velkinReact };
export type { VelkinReactPluginOptions };
