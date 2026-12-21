import express from "express";
import cors from "cors";
import helmet from "helmet";
import path from "node:path";
import fs from "node:fs";
import { mountBackend } from "../../../../backend/express.ts";
import { createBackend } from "./core.ts";
import Project from "./models/Project.ts";

if (fs.existsSync(".env")) process.loadEnvFile(".env");

const root = path.resolve(import.meta.dirname, "..");
const app = express();

app.use(
  helmet({
    // The pages use inline scripts and jQuery from its CDN, as before helmet added a default CSP.
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": null,
        "script-src": ["'self'", "'unsafe-inline'", "https://code.jquery.com"],
      },
    },
  }),
);

app.use("/public", express.static(path.join(root, "public")));

app.use(cors({ origin: "*" })); //For FCC testing purposes only

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Sample front-end
app.route("/:project/").get((_req, res) => {
  res.sendFile(path.join(root, "views/issue.html"));
});

//Index page (static HTML)
app.route("/").get((_req, res) => {
  res.sendFile(path.join(root, "views/index.html"));
});

//Routing for API
mountBackend(app, {
  ...createBackend(Project),
  reset: async () => void (await Project.deleteMany({})),
});

//404 Not Found Middleware
app.use((_req, res) => {
  res.status(404).type("text").send("Not Found");
});

export default app;
