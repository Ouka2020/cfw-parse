// import esbuild from "rollup-plugin-esbuild"
import typescript from "@rollup/plugin-typescript"
import terser from "@rollup/plugin-terser"
import { nodeResolve } from "@rollup/plugin-node-resolve"
import copy from "rollup-plugin-copy"

const isProd = process.env.NODE_ENV === "production"
const outputDir = "dist"

/**
 *  @type {import('rollup').RollupOptions}
 */
export default {
  input: "src/parse.ts",
  output: { file: `${outputDir}/parse.${isProd ? "min.js" : "js"}`, format: "cjs" },
  plugins: [
    typescript(),
    nodeResolve(),
    terser(),
    copy({
      targets: [{ src: "dist/parse.min.js", dest: "d:/software/clash" }],
      flatten: false,
      verbose: true,
      hook: "closeBundle", //very last hook
    }),
  ],
  // external: ["fs/promises"],
}
