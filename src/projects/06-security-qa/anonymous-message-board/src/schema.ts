export interface IReply {
  _id?: unknown;
  text: string;
  delete_password: string;
  created_on: Date;
  reported: boolean;
}

export interface IThread {
  board: string;
  text: string;
  created_on: Date;
  bumped_on: Date;
  reported: boolean;
  delete_password: string;
  replies: IReply[];
}

/** Used for the Mongoose model (Node) and for the IndexedDB model (browser). */
export const threadSchemaDef = {
  board: { type: String, required: true },
  text: { type: String, required: true },
  created_on: { type: Date, default: Date.now },
  bumped_on: { type: Date, default: Date.now },
  reported: { type: Boolean, default: false, required: true },
  delete_password: { type: String, required: true },
  replies: [
    {
      text: { type: String, required: true },
      delete_password: { type: String, required: true },
      created_on: { type: Date, default: Date.now },
      reported: { type: Boolean, default: false },
    },
  ],
};
