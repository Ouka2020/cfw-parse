import { defineConfig } from "vite";
import { nodeExternals } from "rollup-plugin-node-externals";
import { viteStaticCopy } from "vite-plugin-static-copy";

export default defineConfig({
  build: {
    lib: {
      entry: "src/parse.ts",
      name: "parse",
      fileName: "parse.min",
      formats: ["cjs"],
    },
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
});
