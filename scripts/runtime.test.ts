import { expect, it } from "vitest";
import { deploymentOrigin } from "./release-boundaries.ts";

it("accepts immutable Vercel preview hosts", () => {
  expect(
    deploymentOrigin(
      "web",
      "https://tom-portfolio-abcdef123-tomkapons-projects.vercel.app",
    ),
  ).toBe("https://tom-portfolio-abcdef123-tomkapons-projects.vercel.app");
});

it.each([
  undefined,
  "https://portfolio-abcdef123-projects.vercel.app",
  "https://tom-portfolio-abcdef123-tomkapons-projects.vercel.app/path",
  "http://tom-portfolio-abcdef123-tomkapons-projects.vercel.app",
  "https://portfolio.example.com",
  "https://portfolio.vercel.app",
  "https://tom-portfolio-abcdef123-tomkapons-projects.vercel.app/?a=b",
])("rejects an untrusted preview URL %s", (value) => {
  expect(() => deploymentOrigin("web", value)).toThrow();
});
