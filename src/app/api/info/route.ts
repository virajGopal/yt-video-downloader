import { NextResponse } from "next/server";
import { RATE_LIMITS } from "@/lib/vidora/constants";
import { preflightResponse, withCors } from "@/lib/vidora/cors";
import { clientIp, rateLimit } from "@/lib/vidora/ratelimit";
import { validateMediaUrl } from "@/lib/vidora/url";
import { MediaError, fetchMediaInfo } from "@/lib/vidora/ytdlp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_METHODS = ["POST", "OPTIONS"] as const;

export function OPTIONS(request: Request) {
  return preflightResponse(request, CORS_METHODS);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return withCors(
      request,
      NextResponse.json({ error: "Invalid request body." }, { status: 400 }),
      CORS_METHODS,
    );
  }

  const url = typeof (body as { url?: unknown })?.url === "string" ? (body as { url: string }).url : "";
  const validation = validateMediaUrl(url);
  if (!validation.ok || !validation.url || !validation.platform) {
    return withCors(
      request,
      NextResponse.json({ error: validation.error || "Invalid link." }, { status: 400 }),
      CORS_METHODS,
    );
  }

  const ip = clientIp(request);
  const limit = rateLimit(`info:${ip}`, RATE_LIMITS.info.limit, RATE_LIMITS.info.windowMs);
  if (!limit.ok) {
    return withCors(
      request,
      NextResponse.json(
        { error: `Too many requests. Please wait ${limit.retryAfter}s and try again.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
      ),
      CORS_METHODS,
    );
  }

  try {
    const info = await fetchMediaInfo(validation.url, validation.platform);
    return withCors(
      request,
      NextResponse.json(info, { headers: { "Cache-Control": "no-store" } }),
      CORS_METHODS,
    );
  } catch (error) {
    if (error instanceof MediaError) {
      return withCors(
        request,
        NextResponse.json({ error: error.message, code: error.code }, { status: error.status }),
        CORS_METHODS,
      );
    }
    return withCors(
      request,
      NextResponse.json(
        { error: "Something went wrong while reading this media. Please try again." },
        { status: 500 },
      ),
      CORS_METHODS,
    );
  }
}
