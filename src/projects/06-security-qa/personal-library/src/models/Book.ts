import mongoose from "mongoose";
import type { ModelLike } from "../../../../../backend/db/types.ts";
import { bookSchemaDef, type IBook } from "../schema.ts";

const Book = mongoose.model<IBook>(
  "Book",
  new mongoose.Schema<IBook>(bookSchemaDef),
) as unknown as ModelLike<IBook>;

export default Book;
