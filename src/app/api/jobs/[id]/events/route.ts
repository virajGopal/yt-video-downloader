import { preflightResponse, withCors } from "@/lib/vidora/cors";
import { getJob, subscribeJob } from "@/lib/vidora/jobs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORS_METHODS = ["GET", "OPTIONS"] as const;

export function OPTIONS(request: Request) {
  return preflightResponse(request, CORS_METHODS);
}

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const job = getJob(id);

  if (!job) {
    return withCors(
      request,
      new Response(JSON.stringify({ error: "Download not found or expired." }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      }),
      CORS_METHODS,
    );
  }

  const encoder = new TextEncoder();
  let cleanupRef: (() => void) | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      let heartbeat: NodeJS.Timeout | null = null;
      let unsubscribe: (() => void) | null = null;

      const cleanup = () => {
        if (closed) return;
        closed = true;
        if (heartbeat) clearInterval(heartbeat);
        unsubscribe?.();
        try {
          controller.close();
        } catch {
          // already closed
        }
      };
      cleanupRef = cleanup;

      const send = (data: string) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(data));
        } catch {
          cleanup();
        }
      };

      const sendState = (state: typeof job) => {
        send(`event: progress\ndata: ${JSON.stringify(state)}\n\n`);
      };

      sendState(job);

      if (["completed", "failed", "cancelled"].includes(job.status)) {
        cleanup();
        return;
      }

      unsubscribe = subscribeJob(id, (state) => {
        sendState(state);
        if (["completed", "failed", "cancelled"].includes(state.status)) {
          setTimeout(cleanup, 50);
        }
      });

      heartbeat = setInterval(() => send(": keep-alive\n\n"), 15_000);
      if (typeof heartbeat.unref === "function") heartbeat.unref();

      request.signal.addEventListener("abort", cleanup);
    },
    cancel() {
      cleanupRef?.();
    },
  });

  return withCors(
    request,
    new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        Connection: "keep-alive",
        "X-Accel-Buffering": "no",
      },
    }),
    CORS_METHODS,
  );
}
