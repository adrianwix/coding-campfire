export interface IIssue {
  _id?: unknown;
  issue_title?: string;
  issue_text?: string;
  created_by?: string;
  assigned_to?: string;
  status_text?: string;
  open?: boolean;
  created_on?: Date;
  updated_on?: Date;
}

export interface IProject {
  project: string;
  issues: IIssue[];
}

/** Used for the Mongoose model (Node) and for the IndexedDB model (browser). */
export const projectSchemaDef = {
  project: { type: String, required: true },
  issues: [
    {
      issue_title: { type: String, required: true },
      issue_text: { type: String, required: true },
      created_by: { type: String, required: true },
      assigned_to: { type: String, required: false },
      status_text: { type: String, required: false },
      open: { type: Boolean, required: true, default: true },
      created_on: { type: Date, default: Date.now },
      updated_on: { type: Date, default: Date.now },
    },
  ],
};
