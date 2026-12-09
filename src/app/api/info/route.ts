import { NextResponse } from "next/server";
import { RATE_LIMITS } from "@/lib/vidora/constants";
import { clientIp, rateLimit } from "@/lib/vidora/ratelimit";
import { validateMediaUrl } from "@/lib/vidora/url";
import { MediaError, fetchMediaInfo } from "@/lib/vidora/ytdlp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const url = typeof (body as { url?: unknown })?.url === "string" ? (body as { url: string }).url : "";
  const validation = validateMediaUrl(url);
  if (!validation.ok || !validation.url || !validation.platform) {
    return NextResponse.json({ error: validation.error || "Invalid link." }, { status: 400 });
  }

  const ip = clientIp(request);
  const limit = rateLimit(`info:${ip}`, RATE_LIMITS.info.limit, RATE_LIMITS.info.windowMs);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Too many requests. Please wait ${limit.retryAfter}s and try again.` },
      { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
    );
  }

  try {
    const info = await fetchMediaInfo(validation.url, validation.platform);
    return NextResponse.json(info, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof MediaError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    return NextResponse.json(
      { error: "Something went wrong while reading this media. Please try again." },
      { status: 500 },
    );
  }
}
