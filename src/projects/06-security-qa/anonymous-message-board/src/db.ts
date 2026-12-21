import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let memoryServer: MongoMemoryServer | undefined;

export async function connectDb(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;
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
