import type { VercelRequest, VercelResponse } from "@vercel/node";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_TIMEOUT_MS = 8000;

export function sendError(
  res: VercelResponse,
  status: number,
  message: string,
  headers?: Record<string, string>,
): void {
  for (const [key, value] of Object.entries(headers ?? {})) {
    res.setHeader(key, value);
  }
  res.status(status).json({ error: message });
}

export function ensureGet(req: VercelRequest, res: VercelResponse): boolean {
  if (req.method === "GET") return true;

  sendError(res, 405, "Method not allowed", { Allow: "GET" });
  return false;
}

export function requireApiKey(res: VercelResponse): string | null {
  const apiKey = process.env.TMDB_API_KEY;

  if (!apiKey) {
    sendError(res, 500, "TMDB_API_KEY is not configured");
    return null;
  }

  return apiKey;
}

export async function proxyTMDB(
  path: string,
  apiKey: string,
  res: VercelResponse,
): Promise<void> {
  try {
    const response = await fetch(`${TMDB_BASE_URL}${path}`, {
      headers: {
        accept: "application/json",
        authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(TMDB_TIMEOUT_MS),
    });

    const data: unknown = await response.json().catch(() => null);

    if (data === null) {
      sendError(res, 502, "Invalid response from TMDB");
      return;
    }

    res.status(response.status).json(data);
  } catch (error) {
    console.error("TMDB request failed:", error);
    const isTimeout = error instanceof Error && error.name === "TimeoutError";

    sendError(
      res,
      isTimeout ? 504 : 502,
      isTimeout ? "TMDB timeout" : "TMDB is unavailable",
    );
  }
}
