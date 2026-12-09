import type { MovieDetails, MovieListResponse } from "../types/tmdb";

export const fetchMovies = async (
  query: string,
  page = 1,
  signal?: AbortSignal,
): Promise<MovieListResponse> => {
  const params = new URLSearchParams({ page: String(page) });
  const normalizedQuery = query.trim();

  if (normalizedQuery) params.set("query", normalizedQuery);

  const response = await fetch(`/api/movies?${params}`, { signal });

  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data: MovieListResponse = await response.json();
  return { ...data, results: data.results ?? [] };
};

export const fetchTrending = async (
  signal?: AbortSignal,
): Promise<MovieListResponse> => {
  const response = await fetch("/api/trending", { signal });

  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data: MovieListResponse = await response.json();
  return { ...data, results: data.results ?? [] };
};

export const fetchMovieDetails = async (
  id: string,
  signal?: AbortSignal,
): Promise<MovieDetails | null> => {
  const response = await fetch(`/api/movie/${id}`, { signal });

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

  const data: MovieDetails = await response.json();
  return data;
};

const IMAGE_BASE_URL = "/tmdb-img";

export function getPosterUrl(path: string | null, size = "w500"): string {
  return path ? `${IMAGE_BASE_URL}/${size}${path}` : "/no-movie.png";
}
