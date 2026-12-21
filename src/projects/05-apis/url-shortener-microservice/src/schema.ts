export interface IUrl {
  original_url: string;
  short_url: string;
}

/** Used for the Mongoose model (Node) and for the IndexedDB model (browser). */
export const urlSchemaDef = {
  original_url: { type: String, required: true },
  short_url: { type: String, required: true },
};
