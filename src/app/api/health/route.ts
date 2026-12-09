import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

/** Deployment self-check. Reports which required settings are missing (names only, never values) and whether the database answers. */
export async function GET() {
  const missingEnv = ["DATABASE_URL", "AUTH_SECRET"].filter((k) => !process.env[k]);
  if (process.env.AUTH_SECRET && process.env.AUTH_SECRET.length < 32) missingEnv.push("AUTH_SECRET (needs 32+ characters)");

  let database: "ok" | "unreachable" | "tables-missing" | "not-configured" = "not-configured";
  let errorType: string | undefined;
  let code: string | undefined;
  if (process.env.DATABASE_URL) {
    try {
      await db.$queryRaw`SELECT 1`;
      try { await db.event.count(); database = "ok"; } catch (e) { database = "tables-missing"; errorType = e instanceof Error ? e.constructor.name : "Error"; code = (e as { code?: string }).code; }
    } catch (e) {
      database = "unreachable";
      errorType = e instanceof Error ? e.constructor.name : "Error";
    }
  }
  const ok = missingEnv.length === 0 && database === "ok";
  return NextResponse.json({ ok, database, missingEnv, errorType, code }, { status: ok ? 200 : 503 });
}
