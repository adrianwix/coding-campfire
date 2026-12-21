import { Schema, model } from 'mongoose';

export interface IStock {
  stock: string;
  likes: string[];
}

const stockSchema = new Schema<IStock>({
  stock: {
    type: String,
    required: true
  },
  likes: {
    type: [String],
    default: []
  }
});

export const Stock = model<IStock>('Stock', stockSchema);
