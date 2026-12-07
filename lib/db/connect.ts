import 'server-only';

import mongoose from 'mongoose';

const uri = process.env.MONGODB_URI;
if (!uri) throw new Error('MONGODB_URI is not set');

const cached = globalThis as typeof globalThis & {
  mongoose?: Promise<typeof mongoose>;
};

// One cached connection per server instance (docs/database.md §3). The promise lives on
// globalThis so dev hot reloads reuse it instead of opening a new pool each time.
export async function connectDB() {
  // Cache the promise, not the result, so concurrent first calls share one connect.
  cached.mongoose ??= mongoose.connect(uri!, { bufferCommands: false });
  try {
    return await cached.mongoose;
  } catch (err) {
    cached.mongoose = undefined; // let the next call retry
    throw new Error('Failed to connect to MongoDB', { cause: err });
  }
}
