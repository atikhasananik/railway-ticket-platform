import { MongoClient } from "mongodb";

import { env } from "./env.ts";

export const client = new MongoClient(env.MONGODB_URI);

/**
 * Connects on startup. A failure is thrown on purpose: the process must not
 * keep serving requests with no database behind it, because every route would
 * fail and a half-processed payment could stay unrecorded.
 */
export async function connectToMongoDB(): Promise<MongoClient> {
  await client.connect();
  console.log("[db] connected to MongoDB");
  return client;
}

export const db = client.db("railwayDb");

// Call this only when your application terminates
export async function disconnectFromMongoDB(): Promise<void> {
  await client.close();
}
