import type { VercelRequest, VercelResponse } from "@vercel/node";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_TIMEOUT_MS = 8000;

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

  const id = typeof req.query.id === "string" ? req.query.id : "";

  if (!/^\d{1,10}$/.test(id)) {
    res.status(400).json({ error: "Invalid movie id" });
    return;
  }

  try {
    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${id}?append_to_response=credits,videos`,
      {
        headers: {
          accept: "application/json",
          authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(TMDB_TIMEOUT_MS),
      },
    );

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
