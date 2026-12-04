import app from "./index.ts";

const port = Number(process.env.API_PORT ?? 4000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("API_PORT must be an integer from 1 to 65535.");
}

app.listen(port, "127.0.0.1", () => {
  console.info(`Express API listening at http://127.0.0.1:${port}`);
});
