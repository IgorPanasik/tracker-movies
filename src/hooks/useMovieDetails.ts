import { useEffect, useState } from "react";
import { fetchMovieDetails } from "../api/tmdb";
import type { MovieDetails } from "../types/tmdb";

interface DetailsState {
  id: string;
  movie: MovieDetails | null;
  error: string | null;
}

export interface MovieDetailsState {
  movie: MovieDetails | null;
  error: string | null;
}

function useMovieDetails(
  id: string,
  isValidId: boolean,
): MovieDetailsState | null {
  const [state, setState] = useState<DetailsState | null>(null);

  useEffect(() => {
    if (!isValidId) return;

    const controller = new AbortController();

    const load = async () => {
      try {
        const movie = await fetchMovieDetails(id, controller.signal);
        if (controller.signal.aborted) return;
        setState({ id, movie, error: null });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        if (controller.signal.aborted) return;
        setState({
          id,
          movie: null,
          error: "Could not load this movie. Please try again later.",
        });
      }
    };

    load();

    return () => {
      controller.abort();
    };
  }, [id, isValidId]);

  return state !== null && state.id === id ? state : null;
}

export default useMovieDetails;
