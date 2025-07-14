import { defineConfig } from "vite";
import { nodeExternals } from "rollup-plugin-node-externals";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig(({ command }) => {
  return {
    build: {
      lib: {
        entry: "src/parse.ts",
        name: "parse",
        fileName: "parse.min",
        formats: ["cjs"],
      },
    },
    esbuild: {
      drop: command === "build" ? ["console", "debugger"] : undefined,
    },
    plugins: [
      nodeExternals(),
      viteStaticCopy({
        targets: [
          {
            src: "dist/parse.min.js",
            dest: "d:/software/clash",
          },
        ],
        hook: "closeBundle",
      }),
    ],
  };
});
