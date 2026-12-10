import { NextResponse } from "next/server";
import { preflightResponse, withCors } from "@/lib/vidora/cors";
import { cancelJob, getJob } from "@/lib/vidora/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_METHODS = ["GET", "DELETE", "OPTIONS"] as const;

export function OPTIONS(request: Request) {
  return preflightResponse(request, CORS_METHODS);
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const job = getJob(id);
  if (!job) {
    return withCors(
      request,
      NextResponse.json({ error: "Download not found or expired." }, { status: 404 }),
      CORS_METHODS,
    );
  }
  return withCors(
    request,
    NextResponse.json({ job }, { headers: { "Cache-Control": "no-store" } }),
    CORS_METHODS,
  );
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const cancelled = await cancelJob(id);
  if (!cancelled) {
    return withCors(
      request,
      NextResponse.json({ error: "Download not found or expired." }, { status: 404 }),
      CORS_METHODS,
    );
  }
  return withCors(request, NextResponse.json({ ok: true }), CORS_METHODS);
}
