import { useEffect, useState } from "react";
import { fetchMovies } from "../api/tmdb";
import { MAX_PAGE } from "../constants";
import type { Movie } from "../types/tmdb";

interface MoviesState {
  query: string;
  page: number;
  requestKey: number;
  movies: Movie[];
  totalPages: number;
  error: string | null;
}

export interface MoviesResult {
  movies: Movie[];
  totalPages: number;
  error: string | null;
  isLoading: boolean;
  reload: () => void;
}

function useMovies(query: string, page: number): MoviesResult {
  const [state, setState] = useState<MoviesState | null>(null);
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await fetchMovies(query, page, controller.signal);
        if (controller.signal.aborted) return;
        setState({
          query,
          page,
          requestKey,
          movies: data.results,
          totalPages: Math.min(data.total_pages, MAX_PAGE),
          error: null,
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        if (controller.signal.aborted) return;
        setState({
          query,
          page,
          requestKey,
          movies: [],
          totalPages: 0,
          error: "Error fetching movies. Please try again later.",
        });
      }
    };

    load();

    return () => {
      controller.abort();
    };
  }, [query, page, requestKey]);

  const current =
    state !== null &&
    state.query === query &&
    state.page === page &&
    state.requestKey === requestKey
      ? state
      : null;

  return {
    movies: current?.movies ?? [],
    totalPages: current?.totalPages ?? 0,
    error: current?.error ?? null,
    isLoading: current === null,
    reload: () => setRequestKey((key) => key + 1),
  };
}

export default useMovies;
