// Local MongoDB for development when MongoDB isn't installed.
// Downloads a real mongod binary once (cached in ~/.cache/mongodb-binaries)
// and runs it on 127.0.0.1:27017 with data persisted in backend/.mongo-data.
//
// You do NOT need this if you have MongoDB installed or use Atlas: just set
// MONGODB_URI in .env and skip `npm run mongo:local`.
import { mkdirSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../.mongo-data');
const port = Number(process.env.MONGO_PORT) || 27017;
mkdirSync(dbPath, { recursive: true });

const server = await MongoMemoryServer.create({
  instance: { port, ip: '127.0.0.1', dbPath, storageEngine: 'wiredTiger' },
  // 7.0 is a small, stable download; override with MONGOMS_VERSION if needed
  binary: {
    version: process.env.MONGOMS_VERSION || '7.0.24',
    // shared cache outside node_modules, so reinstalls don't re-download
    downloadDir: process.env.MONGOMS_DOWNLOAD_DIR || path.join(os.homedir(), '.cache', 'mongodb-binaries'),
  },
});

console.log(`[mongo] running at ${server.getUri()}  (data: ${dbPath})`);
console.log('[mongo] press Ctrl+C to stop');

const stop = async () => {
  await server.stop({ doCleanup: false }); // keep the data folder
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
setInterval(() => {}, 1 << 30); // keep the process alive
