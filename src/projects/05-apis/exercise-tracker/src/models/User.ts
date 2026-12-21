import mongoose from 'mongoose';
import type { ModelLike } from '../../../../../backend/db/types';
import { userSchemaDef, type IUser } from '../schema';

export type { IExercise, IUser } from '../schema';

export const User = mongoose.model<IUser>(
  'User',
  new mongoose.Schema<IUser>(userSchemaDef),
) as unknown as ModelLike<IUser>;
