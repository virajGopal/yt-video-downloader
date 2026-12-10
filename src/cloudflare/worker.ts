import vinextHandler from "vinext/server/fetch-handler";

export * from "vinext/server/fetch-handler";

const worker = {
  async fetch(
    request: Request,
    ...rest: unknown[]
  ): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      return new Response(
        JSON.stringify({
          error:
            "Media processing API routes are hosted on the Render Node.js backend and are disabled on this Cloudflare Worker.",
          code: "backend_not_hosted_here",
        }),
        {
          status: 501,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-store",
          },
        },
      );
    }

    return (
      vinextHandler as { fetch: (req: Request, ...args: unknown[]) => Promise<Response> }
    ).fetch(request, ...rest);
  },
};

export default worker;
