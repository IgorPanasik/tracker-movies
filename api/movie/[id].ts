import type { VercelRequest, VercelResponse } from "@vercel/node";
import { ensureGet, proxyTMDB, requireApiKey, sendError } from "../../server/tmdb.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!ensureGet(req, res)) return;

  const apiKey = requireApiKey(res);
  if (!apiKey) return;

  const id = typeof req.query.id === "string" ? req.query.id : "";

  if (!/^\d{1,10}$/.test(id)) {
    sendError(res, 400, "Invalid movie id");
    return;
  }

  await proxyTMDB(
    `/movie/${id}?append_to_response=credits,videos`,
    apiKey,
    res,
  );
}
