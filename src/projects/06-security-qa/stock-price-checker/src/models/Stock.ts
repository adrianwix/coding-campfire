import { Schema, model } from 'mongoose';
import type { ModelLike } from '../../../../../backend/db/types';
import { stockSchemaDef, type IStock } from '../schema';

export type { IStock };

export const Stock = model<IStock>('Stock', new Schema<IStock>(stockSchemaDef)) as unknown as ModelLike<IStock>;
