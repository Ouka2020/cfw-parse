import { parse } from "./src/parse";
import yaml from "yaml";
import axios from "axios";
import fs from "fs";

const notify = (title: string, message: string, silent: boolean) => {};

const homeDir = `${process.env.HOME}\\.config\\clash`;

const displayRules = 50;
const testProxyDomain = "mendeley.com";
const testdirectDomain = "microsoft.com";

console.log("home path:", homeDir);

try {
  if (!fs.existsSync("config.yaml")) throw new Error("config.yaml not found");
  const raw = fs.readFileSync("config.yaml", { encoding: "utf-8" });
  console.log("starting...");

  parse(
    raw,
    { homeDir, axios, yaml, console, notify },
    {
      name: "",
      url: "",
      interval: 0,
      selected: [],
      mode: undefined,
    },
  ).then((result: string) => {
    const config: Clash.Configuration = yaml.parse(result);

    console.log(`display first ${displayRules} rules.`);
    console.log("result:", config.rules.slice(0, displayRules));

    console.log(
      `proxy test (domain: ${testProxyDomain}):`,
      config.rules.filter((rule) => rule.match(testProxyDomain) != null),
    );
    console.log(
      `direct test (domain: ${testdirectDomain}):`,
      config.rules.filter((rule) => rule.match(testdirectDomain) != null),
    );

    console.log("done.");
  });
} catch (error) {
  console.log(error.message);
}
