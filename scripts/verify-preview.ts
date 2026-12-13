import { appendFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { verifyPreviews } from "./preview.ts";
const env = process.env;
function result(app: "web" | "api"): unknown {
  return JSON.parse(
    readFileSync(join(env.RUNNER_TEMP!, app + "-preview.json"), "utf8"),
  );
}
const origins = await verifyPreviews(
  {
    team: env.VERCEL_ORG_ID!,
    projects: { web: env.WEB_PROJECT_ID!, api: env.API_PROJECT_ID! },
    revision: env.GITHUB_SHA!,
    run: env.GITHUB_RUN_ID + "/" + env.GITHUB_RUN_ATTEMPT,
    results: { api: result("api"), web: result("web") },
  },
  env.VERCEL_TOKEN!,
);
appendFileSync(
  env.GITHUB_OUTPUT!,
  `api_url=${origins.api}\nweb_url=${origins.web}\n`,
);
