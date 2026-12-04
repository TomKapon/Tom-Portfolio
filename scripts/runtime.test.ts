import { expect, it } from "vitest";
import { previewOrigin } from "./runtime.ts";

it("accepts immutable Vercel preview hosts", () => {
  expect(
    previewOrigin("https://portfolio-abcdef123-projects.vercel.app/"),
  ).toBe("https://portfolio-abcdef123-projects.vercel.app");
});

it.each([
  undefined,
  "http://portfolio-abcdef123-projects.vercel.app",
  "https://portfolio.example.com",
  "https://portfolio.vercel.app",
  "https://portfolio-abcdef123-projects.vercel.app/?a=b",
])("rejects an untrusted preview URL %s", (value) => {
  expect(() => previewOrigin(value)).toThrow();
});
