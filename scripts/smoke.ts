import {
  checkApi,
  checkWeb,
  localApi,
  localWeb,
  previewOrigin,
} from "./runtime.ts";

const preview = process.argv.includes("--preview");
const webOrigin = preview
  ? previewOrigin(process.env.PREVIEW_WEB_URL)
  : localWeb;
const apiOrigin = preview
  ? previewOrigin(process.env.PREVIEW_API_URL)
  : localApi;
const webHeaders =
  preview && process.env.PREVIEW_WEB_BYPASS
    ? { "x-vercel-protection-bypass": process.env.PREVIEW_WEB_BYPASS }
    : undefined;
const apiHeaders =
  preview && process.env.PREVIEW_API_BYPASS
    ? { "x-vercel-protection-bypass": process.env.PREVIEW_API_BYPASS }
    : undefined;

await Promise.all([
  checkWeb(webOrigin, webHeaders, preview),
  checkApi(apiOrigin, apiHeaders),
]);
console.info(
  `Verified ${preview ? "preview" : "loopback"} web and API responses.`,
);
