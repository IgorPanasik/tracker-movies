import type { VercelRequest, VercelResponse } from "@vercel/node";
import { ensureGet, proxyTMDB, requireApiKey, sendError } from "../server/tmdb.js";

const MAX_QUERY_LENGTH = 100;

function getPage(value: unknown): number {
  const page = Number.parseInt(String(value ?? "1"), 10);
  if (Number.isNaN(page) || page < 1) return 1;
  return Math.min(page, 500);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!ensureGet(req, res)) return;

  const apiKey = requireApiKey(res);

  if (!apiKey) return;

  const query =
    typeof req.query.query === "string" ? req.query.query.trim() : "";

  if (query.length > MAX_QUERY_LENGTH) {
    sendError(res, 400, `Query must be at most ${MAX_QUERY_LENGTH} characters`);
    return;
  }

  const page = getPage(req.query.page);
  const path = query
    ? `/search/movie?query=${encodeURIComponent(query)}&page=${page}`
    : `/discover/movie?sort_by=popularity.desc&page=${page}`;
  await proxyTMDB(path, apiKey, res);
}
