// Mongoose connection with a short retry loop (useful when Mongo starts
// slightly after the API, e.g. `npm run mongo:local` in another terminal).
import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);
// Defence in depth against NoSQL injection: query filters can't carry $operators from input
mongoose.set('sanitizeFilter', true);

const RETRIES = 5;
const RETRY_DELAY_MS = 2000;

export async function connectDB(uri = env.MONGODB_URI) {
  for (let attempt = 1; attempt <= RETRIES; attempt += 1) {
    try {
      await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
      const { host, port, name } = mongoose.connection;
      console.log(`[db] connected to ${host}:${port}/${name}`);
      return mongoose.connection;
    } catch (err) {
      console.error(`[db] connection attempt ${attempt}/${RETRIES} failed: ${err.message}`);
      if (attempt === RETRIES) throw err;
      await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
    }
  }
  return null;
}

export const disconnectDB = () => mongoose.disconnect();

// 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
export const dbState = () => ['disconnected', 'connected', 'connecting', 'disconnecting'][mongoose.connection.readyState];
