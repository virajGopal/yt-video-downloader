import { createReadStream } from "node:fs";
import { promises as fs } from "node:fs";
import { Readable } from "node:stream";
import { preflightResponse, withCors } from "@/lib/vidora/cors";
import { getJobFile } from "@/lib/vidora/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_METHODS = ["GET", "OPTIONS"] as const;

export function OPTIONS(request: Request) {
  return preflightResponse(request, CORS_METHODS);
}

const MIME_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mkv: "video/x-matroska",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  opus: "audio/ogg",
  ogg: "audio/ogg",
  wav: "audio/wav",
};

function contentDisposition(filename: string): string {
  const ascii = filename.replace(/[^\x20-\x7e]/g, "_").replace(/["\\]/g, "_");
  const encoded = encodeURIComponent(filename).replace(/['()*]/g, (c) =>
    `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `attachment; filename="${ascii}"; filename*=UTF-8''${encoded}`;
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const file = getJobFile(id);

  if (!file) {
    return withCors(
      request,
      new Response(JSON.stringify({ error: "File is not ready or has expired." }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      }),
      CORS_METHODS,
    );
  }

  let size = file.filesize;
  try {
    const stat = await fs.stat(file.filePath);
    size = stat.size;
  } catch {
    return withCors(
      request,
      new Response(JSON.stringify({ error: "This file has expired. Please download again." }), {
        status: 410,
        headers: { "Content-Type": "application/json" },
      }),
      CORS_METHODS,
    );
  }

  const ext = file.filename.split(".").pop()?.toLowerCase() || "";
  const contentType = MIME_TYPES[ext] || "application/octet-stream";
  const nodeStream = createReadStream(file.filePath);
  const webStream = Readable.toWeb(nodeStream) as unknown as ReadableStream<Uint8Array>;

  return withCors(
    request,
    new Response(webStream, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(size ?? ""),
        "Content-Disposition": contentDisposition(file.filename),
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    }),
    CORS_METHODS,
  );
}
