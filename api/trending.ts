import type { VercelRequest, VercelResponse } from "@vercel/node";
import { ensureGet, proxyTMDB, requireApiKey } from "../server/tmdb.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!ensureGet(req, res)) return;

  const apiKey = requireApiKey(res);
  if (!apiKey) return;
  await proxyTMDB("/trending/movie/week", apiKey, res);
}
