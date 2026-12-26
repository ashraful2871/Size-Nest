/* eslint-env node */
// Replaces react-router-serve, whose request log includes the query string and
// so writes Shopify session tokens (id_token) to the logs.
import { createRequestHandler } from "@react-router/express";
import compression from "compression";
import express from "express";

process.env.NODE_ENV ??= "production";

const build = await import("./build/server/index.js");
const port = Number(process.env.PORT) || 3000;
const host = process.env.HOST;

const app = express();
app.disable("x-powered-by");
app.use(compression());
app.set("trust proxy", 1);
app.use(
  "/assets",
  express.static("build/client/assets", { immutable: true, maxAge: "1y" }),
);
app.use(express.static("build/client"));

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.originalUrl.split("?")[0]; // Never log the query string.
  res.on("finish", () => {
    console.log(
      `${req.method} ${path} ${res.statusCode} - ${Date.now() - start} ms`,
    );
  });
  next();
});

app.all("*", createRequestHandler({ build, mode: process.env.NODE_ENV }));

const onListen = () =>
  console.log(`[server] listening on ${host || "0.0.0.0"}:${port}`);
const server = host
  ? app.listen(port, host, onListen)
  : app.listen(port, onListen);

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.once(signal, () => server.close());
}
