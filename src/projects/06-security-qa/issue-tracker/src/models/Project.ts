import mongoose from "mongoose";
import type { ModelLike } from "../../../../../backend/db/types.ts";
import { projectSchemaDef, type IProject } from "../schema.ts";

const Project = mongoose.model<IProject>(
  "Project",
  new mongoose.Schema<IProject>(projectSchemaDef),
) as unknown as ModelLike<IProject>;

export default Project;
