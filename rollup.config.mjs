// import esbuild from "rollup-plugin-esbuild"
import typescript from "@rollup/plugin-typescript"
import terser from "@rollup/plugin-terser"
import { nodeResolve } from "@rollup/plugin-node-resolve"

const isProd = process.env.NODE_ENV === "production"
const outputDir = "dist"

/**
 *  @type {import('rollup').RollupOptions}
 */
export default {
  input: "src/parse.ts",
  output: { file: `${outputDir}/parse.${isProd ? "min.js" : "js"}`, format: "cjs" },
  plugins: [typescript(), nodeResolve(), terser()],
  // external: ["fs/promises"],
}
