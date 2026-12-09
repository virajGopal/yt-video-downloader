import { spawn } from "node:child_process";
import { NextResponse } from "next/server";
import { FFMPEG_LOCATION, YTDLP_PATH } from "@/lib/vidora/constants";
import { runYtDlp } from "@/lib/vidora/ytdlp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function ffmpegVersion(): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const child = spawn(`${FFMPEG_LOCATION}/ffmpeg`, ["-version"], { stdio: ["ignore", "pipe", "ignore"] });
      let output = "";
      child.stdout?.setEncoding("utf8");
      child.stdout?.on("data", (chunk: string) => {
        output += chunk;
      });
      child.on("error", () => resolve(null));
      child.on("close", (code) => {
        resolve(code === 0 ? output.split("\n")[0] : null);
      });
    } catch {
      resolve(null);
    }
  });
}

export async function GET() {
  const [yt, ff] = await Promise.all([
    runYtDlp(["--version"], { timeoutMs: 10_000 }),
    ffmpegVersion(),
  ]);

  const ytVersion = yt.code === 0 ? yt.stdout.trim() : null;

  return NextResponse.json(
    {
      ok: Boolean(ytVersion && ff),
      engine: { ytDlp: ytVersion, path: YTDLP_PATH },
      ffmpeg: ff,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
