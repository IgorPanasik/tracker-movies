import { useState, useEffect } from "react";
import Search from "./components/Search";
import Spinner from "./components/Spinner";
import MovieCards from "./components/MovieCards";
import useDebounce from "./hooks/useDebounce";
import { fetchMovies } from "./api/tmdb";
import type { Movie } from "./types/tmdb";

export const App = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [movieList, setMovieList] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const debouncedSearchTerm = useDebounce(searchTerm);

  useEffect(() => {
    const controller = new AbortController();

    const load = async () => {
      try {
        const data = await fetchMovies(
          debouncedSearchTerm,
          1,
          controller.signal,
        );
        setMovieList(data.results);
        setErrorMessage(null);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setMovieList([]);
        setErrorMessage("Error fetching movies. Please try again later.");
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };
    load();

    return () => {
      controller.abort();
    };
  }, [debouncedSearchTerm]);

  const handleSearchChange = (query: string) => {
    setSearchTerm(query);
    setIsLoading(query !== debouncedSearchTerm);
  };

  return (
    <main>
      <div className="pattern"></div>
      <div className="wrapper">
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
          <Search searchTerm={searchTerm} setSearchTerm={handleSearchChange} />
        </header>

        <section className="trending"></section>
        <section className="all-movies">
          <h2 className="mt-10">All movies</h2>
          {isLoading ? (
            <Spinner />
          ) : errorMessage ? (
            <p className="text-red-500">{errorMessage}</p>
          ) : (
            <ul>
              {movieList.map((movie) => (
                <MovieCards key={movie.id} movie={movie} />
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};
