import type { MovieListResponse } from "../types/tmdb";

export const fetchMovies = async (
  query: string,
  page = 1,
  signal?: AbortSignal,
): Promise<MovieListResponse> => {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("query", query);

  const response = await fetch(`/api/movies?${params}`, { signal });

  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data: MovieListResponse = await response.json();
  return { ...data, results: data.results ?? [] };
};

const IMAGE_BASE_URL = "https://image.tmdb.org/t/p";

export function getPosterUrl(path: string | null, size = "w500"): string {
  return path ? `${IMAGE_BASE_URL}/${size}${path}` : "/no-movie.png";
}
