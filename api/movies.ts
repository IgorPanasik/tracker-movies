import type { VercelRequest, VercelResponse } from "@vercel/node";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_TIMEOUT_MS = 8000;
const MAX_QUERY_LENGTH = 100;

function getPage(value: unknown): number {
  const page = Number.parseInt(String(value ?? "1"), 10);
  if (Number.isNaN(page) || page < 1) return 1;
  return Math.min(page, 500);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: "TMDB_API_KEY is not configured" });
    return;
  }

  const query =
    typeof req.query.query === "string" ? req.query.query.trim() : "";

  if (query.length > MAX_QUERY_LENGTH) {
    res.status(400).json({
      error: `Query must be at most ${MAX_QUERY_LENGTH} characters`,
    });
    return;
  }

  const page = getPage(req.query.page);
  const path = query
    ? `/search/movie?query=${encodeURIComponent(query)}&page=${page}`
    : `/discover/movie?sort_by=popularity.desc&page=${page}`;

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
      res.status(502).json({ error: "Invalid response from TMDB" });
      return;
    }

    res.status(response.status).json(data);
  } catch (error) {
    console.error("TMDB request failed:", error);
    const isTimeout = error instanceof Error && error.name === "TimeoutError";

    res.status(isTimeout ? 504 : 502).json({
      error: isTimeout ? "TMDB timeout" : "TMDB is unavailable",
    });
  }
}
