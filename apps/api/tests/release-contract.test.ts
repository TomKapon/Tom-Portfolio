import { once } from "node:events";
import { it } from "vitest";
import { createApp } from "../src/index.ts";
import { checkApi } from "../../../scripts/runtime.ts";
import {
  checkReleaseApi,
  verifyCandidateCatalogue,
} from "../../../scripts/release-runtime.ts";

it("runs both the smoke probe and release catalogue verifier against a real loopback API", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const address = server.address();
    if (!address || typeof address === "string")
      throw new Error("Missing TCP address");
    const origin = "http://127.0.0.1:" + address.port;
    await checkApi(origin);
    verifyCandidateCatalogue(await checkReleaseApi(origin));
  } finally {
    server.close();
    await once(server, "close");
  }
});
