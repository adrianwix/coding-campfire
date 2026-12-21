export interface IGenre {
  id: number;
  name: string;
}

export interface ISong {
  title: string;
  artist: string;
  url: string;
  genre_id: number;
}

/** Used for the Mongoose models (Node) and the IndexedDB models (browser). */
export const genreSchemaDef = {
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true, unique: true },
};

export const songSchemaDef = {
  title: { type: String, required: true },
  artist: { type: String, required: true },
  url: { type: String, required: true },
  genre_id: { type: Number, required: true, index: true },
};
