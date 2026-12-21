import mongoose, { Schema } from 'mongoose';
import type { ModelLike } from '../../../../../backend/db/types';
import { genreSchemaDef, songSchemaDef, type IGenre, type ISong } from './schema';

const genreSchema = new Schema(genreSchemaDef);
const songSchema = new Schema(songSchemaDef);

export const Genre = mongoose.model('Genre', genreSchema) as unknown as ModelLike<IGenre>;
export const Song = mongoose.model('Song', songSchema) as unknown as ModelLike<ISong>;
