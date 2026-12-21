import { Schema, model } from 'mongoose';
import type { ModelLike } from '../../../../../backend/db/types';
import { threadSchemaDef, type IThread } from '../schema';

export type { IReply, IThread } from '../schema';

export const Thread = model<IThread>('Thread', new Schema<IThread>(threadSchemaDef)) as unknown as ModelLike<IThread>;
