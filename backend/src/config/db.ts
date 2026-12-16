import { MongoClient } from "mongodb";

import { env } from "./env.ts";

/**
 * The `MongoClient` is cached on `globalThis` so warm serverless invocations
 * (and HMR in local dev) reuse a single client instead of constructing a new
 * one per module load. The connect promise is cached alongside it, so
 * concurrent requests share one connect attempt.
 */
interface MongoCache {
  client: MongoClient;
  connectPromise: Promise<MongoClient> | null;
}

type MongoGlobal = typeof globalThis & {
  __railwayMongo?: MongoCache;
};

const cached: MongoCache = ((globalThis as MongoGlobal).__railwayMongo ??= {
  client: new MongoClient(env.MONGODB_URI, {
    maxPoolSize: 5,
    minPoolSize: 0,
    serverSelectionTimeoutMS: 5000,
    heartbeatFrequencyMS: 10000,
    appName: "railway-backend",
    retryWrites: true,
  }),
  connectPromise: null,
});

export const client = cached.client;

export const db = client.db("railwayDb");

function isTopologyClosedError(error: unknown): boolean {
  const name = error instanceof Error ? error.name : "";
  const message = error instanceof Error ? error.message : String(error);
  return (
    name === "MongoTopologyClosedError" ||
    `${name} ${message}`.includes("Topology is closed")
  );
}

/**
 * Ensures the shared client is connected, sharing one in-flight (or already
 * resolved) connect promise across concurrent callers. On failure the cached
 * promise is cleared so the next invocation retries, and the error is logged
 * once here (all awaiters of the shared promise see the same rejection).
 *
 * If the topology is closed, the global cache entry is also cleared so a
 * future cold/recycled instance creates a fresh client. We deliberately do
 * not attempt to swap the client mid-process: modules already hold imported
 * `client`/`db` references, which cannot be replaced after the fact.
 */
export function ensureMongoConnected(): Promise<MongoClient> {
  if (cached.connectPromise) {
    return cached.connectPromise;
  }

  const promise = (async (): Promise<MongoClient> => {
    try {
      await cached.client.connect();
      return cached.client;
    } catch (error) {
      cached.connectPromise = null;
      console.error("[db] failed to connect to MongoDB", error);
      if (isTopologyClosedError(error)) {
        delete (globalThis as MongoGlobal).__railwayMongo;
      }
      throw error;
    }
  })();

  cached.connectPromise = promise;
  return promise;
}

/**
 * Connects on startup. A failure is thrown on purpose: the process must not
 * keep serving requests with no database behind it, because every route would
 * fail and a half-processed payment could stay unrecorded.
 */
export async function connectToMongoDB(): Promise<MongoClient> {
  const connected = await ensureMongoConnected();
  console.log("[db] connected to MongoDB");
  return connected;
}

// Local scripts / long-running shutdown only — NEVER call in serverless
// request path.
export async function disconnectFromMongoDB(): Promise<void> {
  await client.close();
}
