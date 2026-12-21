import mongoose, { Schema } from 'mongoose';

const genreSchema = new Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true, unique: true },
});

const songSchema = new Schema({
  title: { type: String, required: true },
  artist: { type: String, required: true },
  url: { type: String, required: true },
  genre_id: { type: Number, required: true, index: true },
});

// Expose the Mongo _id as a string `id` and hide Mongo internals.
songSchema.set('toJSON', {
  versionKey: false,
  transform: (_doc, ret: Record<string, unknown>) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});
genreSchema.set('toJSON', {
  versionKey: false,
  transform: (_doc, ret: Record<string, unknown>) => {
    delete ret._id;
    return ret;
  },
});

export const Genre = mongoose.model('Genre', genreSchema);
export const Song = mongoose.model('Song', songSchema);
