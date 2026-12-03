import { defineConfig, type Plugin } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";
import { homedir } from "node:os";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import YAMLPlugin from "unplugin-yaml/vite";

const CVR_PATH = `${homedir()}\\AppData\\Roaming\\io.github.clash-verge-rev.clash-verge-rev`;

// Verge 以普通脚本执行产物，不能包含 ESM 导出语句
const stripMainExport: Plugin = {
  name: "strip-main-export",
  apply: "build",
  generateBundle(_options, bundle) {
    for (const file of Object.values(bundle)) {
      if (file.type === "chunk") {
        file.code = file.code.replace(/export\s*\{[^}]*\}\s*;?/g, "").trimEnd();
      }
    }
  },
};

export default defineConfig(({ command }) => {
  return {
    plugins: [
      stripMainExport,
      YAMLPlugin(),
      viteStaticCopy({
        targets: [
          {
            src: "dist/verge-parse.min.js",
            dest: `${CVR_PATH}\\profiles`,
            rename: (name, ext) => {
              const profile = parse(
                readFileSync(`${CVR_PATH}\\profiles.yaml`, "utf-8"),
              ) as ClashVerge.Profiles;
              if (!profile.current) {
                console.error("No current profile selected");
                return `${name}.${ext}`;
              }
              const currentProfile = profile.items?.find((item) => item.uid === profile.current);
              if (!currentProfile?.option?.script) {
                console.error("Current profile has no script");
                return `${name}.${ext}`;
              }
              const script = profile.items?.find(
                (item) => item.uid === currentProfile.option?.script,
              );
              if (!script?.file) {
                console.error("Script has no file");
                return `${name}.${ext}`;
              }
              console.log(`Copy script file to ${script.file}`);
              return `..\\${script.file}`;
            },
          },
        ],
      }),
    ],
    build: {
      lib: {
        entry: "src/verge-parse.ts",
        name: "verge-parse",
        fileName: "verge-parse.min",
        formats: ["es"],
      },
      rolldownOptions: {
        output: {
          minify: {
            compress: {
              dropConsole: command === "build",
            },
            // 保持原始标识符名，产物需暴露名为 main 的函数且参数名不被打乱
            mangle: false,
          },
        },
      },
    },
  };
});
