import type { Express } from "express";
import Project from "../models/Project.ts";
import isEmpty from "../validation/isEmpty.ts";

type IssueFields = {
  issue_title?: string;
  issue_text?: string;
  created_by?: string;
  assigned_to?: string;
  status_text?: string;
  open?: boolean;
};

const byNewest = (a: { created_on?: Date | null }, b: { created_on?: Date | null }) =>
  Date.parse(String(b.created_on)) - Date.parse(String(a.created_on));

export default function apiRoutes(app: Express): void {
  app
    .route("/api/issues/:project")

    .get(async (req, res) => {
      const project_name = req.params.project as string;

      try {
        const project = await Project.findOne({ project: project_name });
        const issues = project!.issues;
        const query: Record<string, unknown> = { ...req.query };

        issues.sort(byNewest);

        if (query.open) {
          if (query.open === "true") {
            query.open = true;
          } else if (query.open === "false") {
            query.open = false;
          }
        }

        if (!isEmpty(query)) {
          const queryResults = issues.filter((obj) => {
            const doc = obj as unknown as Record<string, unknown>;
            for (const key in query) {
              if (!Object.hasOwn(doc, key) && doc[key] != query[key]) {
                return false;
              }
              return true;
            }
          });

          return res.json(queryResults);
        }

        return res.json(issues);
      } catch (err) {
        return res.status(404).json(err);
      }
    })

    .post(async (req, res) => {
      // Get request information
      const project_name = req.params.project as string;
      const { issue_title, issue_text, created_by, assigned_to, status_text, open } =
        (req.body ?? {}) as IssueFields;
      const newIssue = { issue_title, issue_text, created_by, assigned_to, status_text, open };

      try {
        // Find a project with the param name
        const project = await Project.findOne({ project: project_name });
        // If no project found, create one. Else create a new issue an add it to the project
        if (!project) {
          try {
            const saved = await new Project({
              project: project_name,
              issues: [newIssue],
            }).save();
            return res.json(saved.issues[0]);
          } catch (err) {
            return res.status(404).json(err);
          }
        }
        project.issues.unshift(newIssue);
        try {
          const saved = await project.save();
          const issues = saved.issues;
          issues.sort(byNewest);
          return res.json(issues[0]);
        } catch (err) {
          return res.status(404).json(err);
        }
      } catch (err) {
        return res.status(404).json(err);
      }
    })

    .put(async (req, res) => {
      // Get request information
      const project_name = req.params.project as string;
      const { _id, issue_title, issue_text, created_by, assigned_to, status_text, open } =
        (req.body ?? {}) as IssueFields & { _id?: string };
      const setValues = { issue_title, issue_text, created_by, assigned_to, status_text, open };

      const filteredObj: Record<string, unknown> = {};
      for (const [key, value] of Object.entries(setValues)) {
        if (!isEmpty(value)) {
          filteredObj["issues.$." + key] = value;
        }
      }

      if (isEmpty(filteredObj)) {
        return res.status(400).send("no updated field sent");
      }

      filteredObj["issues.$.updated_on"] = Date.now();

      const updatedFields = Object.keys(filteredObj).length;

      try {
        const result = await Project.updateOne(
          { project: project_name, "issues._id": _id },
          { $set: filteredObj },
        );
        return res.json({
          response: result,
          updatedFields,
          message: "successfully updated",
        });
      } catch {
        return res.send("could not update " + _id);
      }
    })

    .delete(async (req, res) => {
      const { _id } = (req.body ?? {}) as { _id?: string };

      if (isEmpty(_id)) {
        return res.status(400).send("_id error");
      }

      const project = await Project.findOne({ "issues._id": _id });
      const issuesArr = project!.issues.map((issue) => String(issue._id));
      const index = issuesArr.indexOf(String(_id));
      if (index == -1) {
        return res.status(404).send("id not found");
      }

      project!.issues.splice(index, 1);

      const saved = await project!.save();
      return res.json({
        project: saved,
        message: "valid _id",
      });
    });
}
