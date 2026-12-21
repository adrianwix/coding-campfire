import mongoose from 'mongoose';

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

const UserSchema = new mongoose.Schema<IUser>({
  username: { type: String, required: true },
  count: { type: Number },
  log: [
    {
      description: { type: String, required: true },
      duration: { type: Number, required: true },
      date: { type: String, default: () => String(Date.now()) },
    },
  ],
});

export const User = mongoose.model<IUser>('User', UserSchema);
