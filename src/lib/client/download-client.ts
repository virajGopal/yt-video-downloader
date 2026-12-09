import type { JobState, MediaInfo, Platform } from "@/lib/vidora/types";

export class ApiRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.code = code;
  }
}

async function parseError(response: Response): Promise<ApiRequestError> {
  let message = "Something went wrong. Please try again.";
  let code: string | undefined;
  try {
    const data = await response.json();
    if (typeof data?.error === "string") message = data.error;
    if (typeof data?.code === "string") code = data.code;
  } catch {
    // ignore
  }
  return new ApiRequestError(message, response.status, code);
}

export async function fetchMediaInfo(url: string, signal?: AbortSignal): Promise<MediaInfo> {
  const response = await fetch("/api/info", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
    signal,
  });
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as MediaInfo;
}

export interface StartDownloadInput {
  url: string;
  formatId: string;
  title: string;
  thumbnail: string | null;
  duration: number | null;
  platform: Platform;
}

export async function startDownload(
  input: StartDownloadInput,
): Promise<{ jobId: string; job: JobState }> {
  const response = await fetch("/api/download", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      url: input.url,
      formatId: input.formatId,
      meta: {
        title: input.title,
        thumbnail: input.thumbnail,
        duration: input.duration,
      },
    }),
  });
  if (!response.ok) throw await parseError(response);
  return (await response.json()) as { jobId: string; job: JobState };
}

export async function cancelDownload(jobId: string): Promise<void> {
  const response = await fetch(`/api/jobs/${jobId}`, { method: "DELETE" });
  if (!response.ok && response.status !== 404) throw await parseError(response);
}

export async function fetchJob(jobId: string): Promise<JobState> {
  const response = await fetch(`/api/jobs/${jobId}`, { cache: "no-store" });
  if (!response.ok) throw await parseError(response);
  const data = (await response.json()) as { job: JobState };
  return data.job;
}

export function fileUrl(jobId: string): string {
  return `/api/jobs/${jobId}/file`;
}
