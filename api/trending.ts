import type { VercelRequest, VercelResponse } from "@vercel/node";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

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

  try {
    const response = await fetch(`${TMDB_BASE_URL}/trending/movie/week`, {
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
