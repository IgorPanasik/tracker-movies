import type { VercelRequest, VercelResponse } from "@vercel/node";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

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

  const query = typeof req.query.query === "string" ? req.query.query : "";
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
    });

    const data: unknown = await response.json();
    res.status(response.status).json(data);
  } catch (error) {
    console.error("TMDB request failed:", error);
    res.status(502).json({ error: "TMDB is unavailable" });
  }
}
