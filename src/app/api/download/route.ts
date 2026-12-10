import { NextResponse } from "next/server";
import { RATE_LIMITS } from "@/lib/vidora/constants";
import { preflightResponse, withCors } from "@/lib/vidora/cors";
import { createJob } from "@/lib/vidora/jobs";
import { clientIp, rateLimit } from "@/lib/vidora/ratelimit";
import { validateMediaUrl } from "@/lib/vidora/url";
import { MediaError } from "@/lib/vidora/ytdlp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_METHODS = ["POST", "OPTIONS"] as const;

export function OPTIONS(request: Request) {
  return preflightResponse(request, CORS_METHODS);
}

function cleanTitle(value: unknown): string {
  if (typeof value !== "string") return "Untitled media";
  return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 200) || "Untitled media";
}

function cleanThumbnail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!/^https?:\/\//i.test(value)) return null;
  return value.slice(0, 2000);
}

function cleanDuration(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) return null;
  return Math.min(Math.round(value), 24 * 60 * 60);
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

  const payload = (body || {}) as {
    url?: unknown;
    formatId?: unknown;
    meta?: { title?: unknown; thumbnail?: unknown; duration?: unknown };
  };

  const validation = validateMediaUrl(typeof payload.url === "string" ? payload.url : "");
  if (!validation.ok || !validation.url || !validation.platform) {
    return withCors(
      request,
      NextResponse.json({ error: validation.error || "Invalid link." }, { status: 400 }),
      CORS_METHODS,
    );
  }

  const formatId = typeof payload.formatId === "string" ? payload.formatId : "";
  if (!formatId) {
    return withCors(
      request,
      NextResponse.json({ error: "Choose a format to download." }, { status: 400 }),
      CORS_METHODS,
    );
  }

  const ip = clientIp(request);
  const limit = rateLimit(`download:${ip}`, RATE_LIMITS.download.limit, RATE_LIMITS.download.windowMs);
  if (!limit.ok) {
    return withCors(
      request,
      NextResponse.json(
        { error: `Too many download requests. Please wait ${limit.retryAfter}s and try again.` },
        { status: 429, headers: { "Retry-After": String(limit.retryAfter) } },
      ),
      CORS_METHODS,
    );
  }

  try {
    const job = await createJob({
      url: validation.url,
      platform: validation.platform,
      formatId,
      ip,
      title: cleanTitle(payload.meta?.title),
      thumbnail: cleanThumbnail(payload.meta?.thumbnail),
      duration: cleanDuration(payload.meta?.duration),
    });
    return withCors(
      request,
      NextResponse.json({ jobId: job.id, job }, { status: 202 }),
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
        { error: "Couldn't start the download. Please try again." },
        { status: 500 },
      ),
      CORS_METHODS,
    );
  }
}
