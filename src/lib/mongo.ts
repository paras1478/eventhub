import { MongoClient } from "mongodb";

// Optional MongoDB mirror. Set MONGODB_URI to enable; otherwise everything here is a no-op.
// Postgres stays the source of truth (login, events, registrations). Only password HASHES are ever copied, never plain text.
let client: Promise<MongoClient> | null = null;
const getClient = () => (client ??= new MongoClient(process.env.MONGODB_URI!, { serverSelectionTimeoutMS: 5000 }).connect());

export async function mirrorSignup(doc: { userId: string; organizationId: string | null; name: string; email: string; organization: string; passwordHash: string }) {
  if (!process.env.MONGODB_URI) return;
  try {
    const c = await getClient();
    await c.db(process.env.MONGODB_DB || "eventhub").collection("signups").insertOne({ ...doc, createdAt: new Date() });
  } catch (e) {
    client = null; // allow a fresh connection next time
    console.error("MongoDB mirror failed:", e instanceof Error ? e.message : e);
  }
}
