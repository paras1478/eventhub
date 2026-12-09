import { NextResponse } from "next/server";
import { ZodError, type ZodType } from "zod";
import { rateLimit } from "./rate-limit";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
  }
}

export const badRequest = (m: string, d?: unknown) => new ApiError(400, m, d);
export const unauthorized = (m = "Please log in to continue") => new ApiError(401, m);
export const forbidden = (m = "You do not have access to this resource") => new ApiError(403, m);
export const notFound = (m = "Not found") => new ApiError(404, m);
export const conflict = (m: string) => new ApiError(409, m);

type Ctx = { params: Promise<Record<string, string>> };
type Handler = (req: Request, ctx: Ctx) => Promise<Response | unknown>;

/** Wraps a route handler: CSRF origin check on mutations + centralized error handling. */
export function route(handler: Handler) {
  return async (req: Request, ctx: Ctx) => {
    try {
      if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) assertSameOrigin(req);
      const out = await handler(req, ctx);
      if (out instanceof Response) return out;
      return NextResponse.json(out ?? { ok: true });
    } catch (e) {
      if (e instanceof ApiError)
        return NextResponse.json({ error: e.message, details: e.details }, { status: e.status });
      if (e instanceof ZodError)
        return NextResponse.json(
          { error: "Validation failed", details: fieldErrors(e) },
          { status: 400 },
        );
      console.error("[api]", req.method, req.url, e);
      return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

/** CSRF defence in depth (cookies are also SameSite=Lax): browser mutations must come from our origin. */
function assertSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return; // non-browser clients (curl, tests) don't send Origin
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (new URL(origin).host !== host) throw forbidden("Cross-origin request blocked");
}

export function fieldErrors(e: ZodError) {
  const out: Record<string, string> = {};
  for (const i of e.issues) {
    const k = i.path.join(".") || "_";
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

export async function parseBody<T>(req: Request, schema: ZodType<T>): Promise<T> {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    throw badRequest("Request body must be valid JSON");
  }
  return schema.parse(json);
}

export function clientIp(req: Request) {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
}

export function limit(req: Request, name: string, max: number, windowMs: number) {
  const r = rateLimit(`${name}:${clientIp(req)}`, max, windowMs);
  if (!r.ok) throw new ApiError(429, `Too many attempts. Try again in ${r.retryAfter}s.`);
}

export function pagination(url: URL, defaultSize = 20) {
  const page = Math.max(1, Number(url.searchParams.get("page")) || 1);
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get("pageSize")) || defaultSize));
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}
