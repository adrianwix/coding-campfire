export interface IExercise {
  description: string;
  duration: number;
  date?: string;
}

export interface IUser {
  username: string;
  count?: number;
  log: IExercise[];
}

/** Used for the Mongoose model (Node) and for the IndexedDB model (browser). */
export const userSchemaDef = {
  username: { type: String, required: true },
  count: { type: Number },
  log: [
    {
      description: { type: String, required: true },
      duration: { type: Number, required: true },
      date: { type: String, default: () => String(Date.now()) },
    },
  ],
};
