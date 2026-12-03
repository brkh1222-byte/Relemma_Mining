import { execSync } from "node:child_process";
import { join } from "node:path";
import { deploy } from "./deploy.js";
import { ROOT } from "./lib/files.js";
import { fundLocal } from "./lib/fund-local.js";
import { seed } from "./seed.js";
import { syncWeb } from "./lib/sync-web.js";

const foundry = `${process.env.HOME}/.foundry/bin`;
execSync("forge build", {
  cwd: join(ROOT, "contracts"), stdio: "inherit",
  env: { ...process.env, PATH: `${process.env.PATH}:${foundry}` },
});
await fundLocal();
await deploy();
await seed();
syncWeb();
console.log("demo:reset done");
