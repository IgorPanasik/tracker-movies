import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import MovieCards from "../components/MovieCards";
import Pagination from "../components/Pagination";
import Search from "../components/Search";
import Spinner from "../components/Spinner";
import TrendingCard from "../components/TrendingCard";
import { MAX_PAGE, MAX_QUERY_LENGTH } from "../constants";
import useDebounce from "../hooks/useDebounce";
import useMovies from "../hooks/useMovies";
import { fetchTrending } from "../api/tmdb";
import type { Movie } from "../types/tmdb";

function normalizePage(param: string | null): number {
  const parsed = Number.parseInt(param ?? "1", 10);
  return Number.isNaN(parsed) ? 1 : Math.min(Math.max(parsed, 1), MAX_PAGE);
}

const HomePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get("q") ?? "").slice(0, MAX_QUERY_LENGTH);
  const debouncedQuery = useDebounce(query);
  const page = normalizePage(searchParams.get("page"));
  const { movies, totalPages, error, isLoading, reload } = useMovies(
    debouncedQuery,
    page,
  );
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousPage = useRef(page);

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

  useEffect(() => {
    const param = searchParams.get("page");
    if (param === null) return;

    const normalized = normalizePage(param);

    if (normalized === 1 || String(normalized) !== param) {
      const next = new URLSearchParams(searchParams);

      if (normalized === 1) next.delete("page");
      else next.set("page", String(normalized));

      setSearchParams(next, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const pageIsUnavailable = totalPages > 0 && page > totalPages;

  useEffect(() => {
    if (!pageIsUnavailable) return;

    const next = new URLSearchParams(searchParams);

    if (totalPages === 1) next.delete("page");
    else next.set("page", String(totalPages));

    setSearchParams(next, { replace: true });
  }, [pageIsUnavailable, totalPages, searchParams, setSearchParams]);

  useEffect(() => {
    if (isLoading || previousPage.current === page) return;
    previousPage.current = page;

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
      .matches
      ? "auto"
      : "smooth";

    headingRef.current?.scrollIntoView({ behavior, block: "start" });
    headingRef.current?.focus({ preventScroll: true });
  }, [page, isLoading]);

  const handleSearchChange = (value: string) => {
    const nextQuery = value.slice(0, MAX_QUERY_LENGTH);
    const nextParams = new URLSearchParams(searchParams);

    previousPage.current = 1;

    if (nextQuery) {
      nextParams.set("q", nextQuery);
    } else {
      nextParams.delete("q");
    }

    nextParams.delete("page");

    setSearchParams(nextParams, { replace: true });
  };

  const showSpinner =
    query !== debouncedQuery || isLoading || pageIsUnavailable;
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
        <h2
          ref={headingRef}
          tabIndex={-1}
          className="mt-10 scroll-mt-6 focus:outline-none"
        >
          {trimmedQuery ? `Results for "${trimmedQuery}"` : "All movies"}
        </h2>

        {showSpinner ? (
          <Spinner />
        ) : error ? (
          <div>
            <p role="alert" className="text-red-500">
              {error}
            </p>
            <button
              type="button"
              onClick={reload}
              className="button button--secondary mt-4"
            >
              Try again
            </button>
          </div>
        ) : movies.length === 0 ? (
          <p className="text-light-200">No movies found.</p>
        ) : (
          <>
            <ul>
              {movies.map((movie) => (
                <MovieCards key={movie.id} movie={movie} />
              ))}
            </ul>
            {totalPages > 1 && (
              <Pagination page={page} totalPages={totalPages} />
            )}
          </>
        )}
      </section>
    </>
  );
};

export default HomePage;
