import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import fs from "node:fs";
import { mountBackend } from "../../../../backend/express.ts";
import { createBackend } from "./core.ts";
import Book from "./models/Book.ts";

if (fs.existsSync(".env")) process.loadEnvFile(".env");

const root = path.resolve(import.meta.dirname, "..");
const app = express();

app.use(
  helmet({
    // All scripts are served from this origin (client bundle built from src/client).
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": null,
        "script-src": ["'self'"],
      },
    },
  }),
);
// helmet 3's hidePoweredBy({ setTo: "PHP 4.2.0" }): helmet now only removes the header, so set it here.
app.use((_req, res, next) => {
  res.setHeader("X-Powered-By", "PHP 4.2.0");
  next();
});
// helmet 3's noCache() (removed from helmet): disable client-side caching.
app.use((_req, res, next) => {
  res.setHeader("Surrogate-Control", "no-store");
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.setHeader("Pragma", "no-cache");
  res.setHeader("Expires", "0");
  next();
});

app.use("/public", express.static(path.join(root, "public")));

app.use(cors({ origin: "*" })); //USED FOR FCC TESTING PURPOSES ONLY!

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Index page (static HTML)
app.route("/").get((_req, res) => {
  res.sendFile(path.join(root, "views/index.html"));
});

//Routing for API
mountBackend(app, {
  ...createBackend(Book),
  reset: async () => void (await Book.deleteMany({})),
});

//404 Not Found Middleware
app.use((_req, res) => {
  res.status(404).type("text").send("Not Found");
});

export default app;
