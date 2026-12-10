function parseAllowedOrigins(): Set<string> {
  const raw = process.env.VIDORA_ALLOWED_ORIGINS || "";
  const origins = new Set<string>();
  for (const part of raw.split(",")) {
    const trimmed = part.trim();
    if (!trimmed || trimmed === "*") continue;
    try {
      origins.add(new URL(trimmed).origin);
    } catch {
      // Ignore malformed origin entries
    }
  }
  return origins;
}

export function getAllowedOrigin(request: Request): string | null {
  const originHeader = request.headers.get("origin");
  if (!originHeader) return null;

  let normalized: string;
  try {
    normalized = new URL(originHeader).origin;
  } catch {
    return null;
  }

  const allowed = parseAllowedOrigins();
  return allowed.has(normalized) ? normalized : null;
}

function appendVaryOrigin(headers: Headers) {
  const existing = headers.get("Vary");
  if (!existing) {
    headers.set("Vary", "Origin");
    return;
  }
  const values = existing.split(",").map((v) => v.trim().toLowerCase());
  if (!values.includes("origin")) {
    headers.set("Vary", `${existing}, Origin`);
  }
}

function applyCorsHeaders(
  headers: Headers,
  origin: string,
  methods: readonly string[],
  isPreflight: boolean,
) {
  headers.set("Access-Control-Allow-Origin", origin);
  appendVaryOrigin(headers);
  headers.set("Access-Control-Allow-Methods", methods.join(", "));
  headers.set("Access-Control-Allow-Headers", "Content-Type, Cache-Control, Last-Event-ID");
  headers.set("Access-Control-Expose-Headers", "Content-Disposition, Content-Length, Retry-After");
  if (isPreflight) {
    headers.set("Access-Control-Max-Age", "86400");
  }
}

export function preflightResponse(request: Request, methods: readonly string[]): Response {
  const response = new Response(null, { status: 204 });
  appendVaryOrigin(response.headers);
  const allowedOrigin = getAllowedOrigin(request);
  if (allowedOrigin) {
    applyCorsHeaders(response.headers, allowedOrigin, methods, true);
  }
  return response;
}

export function withCors<T extends Response>(
  request: Request,
  response: T,
  methods: readonly string[],
): T {
  const allowedOrigin = getAllowedOrigin(request);
  if (allowedOrigin) {
    applyCorsHeaders(response.headers, allowedOrigin, methods, false);
  }
  return response;
}
