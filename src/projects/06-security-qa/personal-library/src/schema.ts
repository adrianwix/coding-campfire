export interface IBook {
  title: string;
  commentcount: number;
  comments: string[];
}

/** Used for the Mongoose model (Node) and for the IndexedDB model (browser). */
export const bookSchemaDef = {
  title: { type: String, required: true },
  commentcount: { type: Number, default: 0 },
  comments: [String],
};
