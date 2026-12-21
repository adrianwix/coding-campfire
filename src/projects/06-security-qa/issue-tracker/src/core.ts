import { del, get, json, post, put, text, type Backend } from '../../../../backend/types';
import type { ModelLike } from '../../../../backend/db/types';
import isEmpty from './validation/isEmpty';
import type { IProject } from './schema';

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

const PATH = '/api/issues/:project';

export function createBackend(Project: ModelLike<IProject>): Backend {
  return {
    routes: [
      get(PATH, async req => {
        const project_name = req.params.project;

        try {
          const project = await Project.findOne({ project: project_name });
          // A project without issues yet is an empty list (it used to answer 404 with an empty body).
          if (!project) return json([]);
          const issues = project.issues;
          const query: Record<string, unknown> = { ...req.query };

          issues.sort(byNewest);

          if (query.open) {
            if (query.open === 'true') {
              query.open = true;
            } else if (query.open === 'false') {
              query.open = false;
            }
          }

          if (!isEmpty(query)) {
            // Every query field must match (the original returned after checking only the first one).
            const queryResults = issues.filter(obj => {
              const doc = obj as unknown as Record<string, unknown>;
              return Object.keys(query).every(key => String(doc[key]) === String(query[key]));
            });

            return json(queryResults);
          }

          return json(issues);
        } catch (err) {
          return json(err, 404);
        }
      }),

      post(PATH, async req => {
        // Get request information
        const project_name = req.params.project;
        const { issue_title, issue_text, created_by, assigned_to, status_text, open } = req.body as IssueFields;
        const newIssue = { issue_title, issue_text, created_by, assigned_to, status_text, open };

        try {
          // Find a project with the param name
          const project = await Project.findOne({ project: project_name });
          // If no project found, create one. Else create a new issue an add it to the project
          if (!project) {
            try {
              const saved = await new Project({ project: project_name, issues: [newIssue] }).save();
              return json(saved.issues[0]);
            } catch (err) {
              return json(err, 404);
            }
          }
          project.issues.unshift(newIssue);
          try {
            const saved = await project.save();
            const issues = saved.issues;
            issues.sort(byNewest);
            return json(issues[0]);
          } catch (err) {
            return json(err, 404);
          }
        } catch (err) {
          return json(err, 404);
        }
      }),

      put(PATH, async req => {
        // Get request information
        const project_name = req.params.project;
        const { _id, issue_title, issue_text, created_by, assigned_to, status_text, open } = req.body as IssueFields & {
          _id?: string;
        };
        const setValues = { issue_title, issue_text, created_by, assigned_to, status_text, open };

        const filteredObj: Record<string, unknown> = {};
        for (const [key, value] of Object.entries(setValues)) {
          if (!isEmpty(value)) {
            filteredObj['issues.$.' + key] = value;
          }
        }

        if (isEmpty(filteredObj)) return text('no updated field sent', 400);

        filteredObj['issues.$.updated_on'] = Date.now();

        const updatedFields = Object.keys(filteredObj).length;

        try {
          const result = await Project.updateOne(
            { project: project_name, 'issues._id': _id },
            { $set: filteredObj },
          );
          return json({ response: result, updatedFields, message: 'successfully updated' });
        } catch {
          return text('could not update ' + _id);
        }
      }),

      del(PATH, async req => {
        const { _id } = req.body as { _id?: string };

        if (isEmpty(_id)) return text('_id error', 400);

        const project = await Project.findOne({ 'issues._id': _id });
        const issuesArr = project!.issues.map(issue => String(issue._id));
        const index = issuesArr.indexOf(String(_id));
        if (index == -1) return text('id not found', 404);

        project!.issues.splice(index, 1);

        const saved = await project!.save();
        return json({ project: saved, message: 'valid _id' });
      }),
    ],
  };
}
