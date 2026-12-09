import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import MovieCards from "../components/MovieCards";
import Search from "../components/Search";
import Spinner from "../components/Spinner";
import TrendingCard from "../components/TrendingCard";
import { MAX_QUERY_LENGTH } from "../constants";
import useDebounce from "../hooks/useDebounce";

import type { Movie } from "../types/tmdb";
import { fetchMovies, fetchTrending } from "../api/tmdb";

interface MoviesState {
  query: string;
  movies: Movie[];
  error: string | null;
}

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").slice(0, MAX_QUERY_LENGTH);
  const debouncedQuery = useDebounce(query);
  const [state, setState] = useState<MoviesState | null>(null);
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await fetchMovies(debouncedQuery, 1, controller.signal);
        if (controller.signal.aborted) return;
        setState({
          query: debouncedQuery,
          movies: data.results,
          error: null,
        });
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        if (controller.signal.aborted) return;
        setState({
          query: debouncedQuery,
          movies: [],
          error: "Error fetching movies. Please try again later.",
        });
      }
    };

    load();

    return () => {
      controller.abort();
    };
  }, [debouncedQuery]);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await fetchTrending(controller.signal);
        if (controller.signal.aborted) return;
        setTrendingMovies(data.results.slice(0, 10));
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        console.error("Trending request failed:", error);
      }
    };

    load();

    return () => {
      controller.abort();
    };
  }, []);

  const handleSearchChange = (value: string) => {
    const nextQuery = value.slice(0, MAX_QUERY_LENGTH);
    const nextParams = new URLSearchParams(searchParams);

    if (nextQuery) {
      nextParams.set("q", nextQuery);
    } else {
      nextParams.delete("q");
    }

    setSearchParams(nextParams, { replace: true });
  };

  const currentState =
    state !== null && state.query === debouncedQuery ? state : null;
  const isLoading = query !== debouncedQuery || currentState === null;
  const movies = currentState?.movies ?? [];
  const errorMessage = currentState?.error ?? null;
  const trimmedQuery = debouncedQuery.trim();

  return (
    <>
      <header>
        <img
          src="/hero.webp"
          width={943}
          height={564}
          alt="Tracker Movies"
          fetchPriority="high"
        />
        <h1>
          Find <span className="text-gradient">Movies </span>You'll Enjoy
          Without the Hassle
        </h1>
        <Search searchTerm={query} setSearchTerm={handleSearchChange} />
      </header>

      {trendingMovies.length > 0 && (
        <section className="trending" aria-labelledby="trending-heading">
          <h2 id="trending-heading">Trending this week</h2>
          <ul>
            {trendingMovies.map((movie, index) => (
              <TrendingCard key={movie.id} movie={movie} rank={index + 1} />
            ))}
          </ul>
        </section>
      )}

      <section className="all-movies">
        <h2 className="mt-10">
          {trimmedQuery ? `Results for "${trimmedQuery}"` : "All movies"}
        </h2>

        {isLoading ? (
          <Spinner />
        ) : errorMessage ? (
          <p role="alert" className="text-red-500">
            {errorMessage}
          </p>
        ) : movies.length === 0 ? (
          <p className="text-light-200">No movies found.</p>
        ) : (
          <ul>
            {movies.map((movie) => (
              <MovieCards key={movie.id} movie={movie} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
};

export default HomePage;
