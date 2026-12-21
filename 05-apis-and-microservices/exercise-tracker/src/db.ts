import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer: MongoMemoryServer | undefined;

/** Connects to MONGO_URI, or to an in-memory MongoDB when it is not set. */
export async function connectDb(): Promise<void> {
  let uri = process.env.MONGO_URI;
  if (!uri) {
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri();
    console.log('MONGO_URI not set: using an in-memory MongoDB database');
  }
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

export async function disconnectDb(): Promise<void> {
  await mongoose.disconnect();
  await memoryServer?.stop();
  memoryServer = undefined;
}
