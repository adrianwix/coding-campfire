import express from "express";
import cors from "cors";
import helmet from "helmet";
import fs from "node:fs";
import { mountApiIndex, mountBackend } from "../../../../backend/express.ts";
import { createBackend } from "./core.ts";
import Project from "./models/Project.ts";

if (fs.existsSync(".env")) process.loadEnvFile(".env");

const app = express();

app.use(
  helmet(),
);

app.use(cors({ origin: "*" })); //For FCC testing purposes only

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

mountApiIndex(app, 'issue-tracker');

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
