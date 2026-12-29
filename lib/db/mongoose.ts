import mongoose from "mongoose";

/**
 * Global caching for Next.js in development to prevent connection pool exhaustion
 * during Hot Module Replacement (HMR).
 */
let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error(
      "Please define the MONGODB_URI environment variable inside .env"
    );
  }

  if (cached.conn && mongoose.connection.readyState === 1) return cached.conn;
  if (cached.conn) {
    cached.conn = null;
    cached.promise = null;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongoose) => {
      return mongoose;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}

// Public pages can use their existing static fallback while Atlas is unreachable.
// Keep the normal connection attempt running so live data is used when it succeeds.
let publicAttempt: Promise<typeof mongoose | null> | null = null;
let publicRetryAt = 0;
const PUBLIC_WAIT_MS = 800;
const PUBLIC_RETRY_MS = 15_000;

export async function connectToPublicDatabase() {
  if (cached.conn && mongoose.connection.readyState === 1) return cached.conn;
  if (Date.now() < publicRetryAt) throw new Error("Public database connection unavailable");

  if (!publicAttempt) {
    publicAttempt = connectToDatabase()
      .then(connection => { publicRetryAt = 0; return connection; })
      .catch(() => { publicRetryAt = Date.now() + PUBLIC_RETRY_MS; return null; })
      .finally(() => { publicAttempt = null; });
  }

  const connection = await Promise.race([
    publicAttempt,
    new Promise<null>(resolve => setTimeout(() => resolve(null), PUBLIC_WAIT_MS)),
  ]);
  if (connection) return connection;

  publicRetryAt = Date.now() + PUBLIC_RETRY_MS;
  throw new Error("Public database connection unavailable");
}
