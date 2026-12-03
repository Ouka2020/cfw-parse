import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
// 为 tsx 添加 yaml 导入支持
registerHooks({
    load(url, context, nextLoad) {
        if (!url.endsWith(".yaml") && !url.endsWith(".yml"))
            return nextLoad(url, context);
        return {
            format: "module",
            source: `export default ${JSON.stringify(parse(readFileSync(fileURLToPath(url), "utf-8")))};`,
            shortCircuit: true,
        };
    },
});
const { run } = await import("./runner");
run();
