import { NextResponse } from "next/server";
import { cancelJob, getJob } from "@/lib/vidora/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const job = getJob(id);
  if (!job) {
    return NextResponse.json({ error: "Download not found or expired." }, { status: 404 });
  }
  return NextResponse.json({ job }, { headers: { "Cache-Control": "no-store" } });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const cancelled = await cancelJob(id);
  if (!cancelled) {
    return NextResponse.json({ error: "Download not found or expired." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
