// import esbuild from "rollup-plugin-esbuild"
import typescript from "@rollup/plugin-typescript"
import terser from "@rollup/plugin-terser"

const isProd = process.env.NODE_ENV === "production"
const outputDir = "dist"

export default {
  input: "src/parse.ts",
  output: { file: `${outputDir}/parse.${isProd ? "min.js" : "js"}`, format: "cjs" },
  plugins: [typescript(), terser()],
}
