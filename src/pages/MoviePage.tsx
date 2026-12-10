import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router";
import { getPosterUrl } from "../api/tmdb";
import MovieCast from "../components/MovieCast";
import MovieHero from "../components/MovieHero";
import MovieStatus from "../components/MovieStatus";
import Spinner from "../components/Spinner";
import TrailerModal from "../components/TrailerModal";
import useMovieDetails from "../hooks/useMovieDetails";
import NotFoundPage from "./NotFoundPage";

const MoviePage = () => {
  const { id = "" } = useParams();
  const location = useLocation();
  const linkState = location.state as { from?: unknown } | null;
  const from =
    typeof linkState?.from === "string" &&
    linkState.from.startsWith("/") &&
    !linkState.from.startsWith("//")
      ? linkState.from
      : "/";
  const isValidId = /^\d{1,10}$/.test(id);
  const details = useMovieDetails(id, isValidId);
  const movie = details?.movie ?? null;
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

  useEffect(() => {
    if (!movie) return;

    const previousTitle = document.title;
    document.title = `${movie.title} — Tracker Movies`;

    return () => {
      document.title = previousTitle;
    };
  }, [movie]);

  if (!isValidId) return <NotFoundPage />;

  if (details === null) {
    return (
      <div className="page-loader">
        <Spinner />
      </div>
    );
  }

  if (details.error) {
    return (
      <MovieStatus
        title="Could not load the movie"
        text={details.error}
        from={from}
      />
    );
  }

  if (!movie) {
    return (
      <MovieStatus
        code="404"
        title="Movie not found"
        text={`TMDB has no movie with id ${id}.`}
        from={from}
      />
    );
  }

  const trailer =
    movie.videos.results.find(
      (video) =>
        video.site === "YouTube" && video.type === "Trailer" && video.official,
    ) ??
    movie.videos.results.find(
      (video) => video.site === "YouTube" && video.type === "Trailer",
    );

  return (
    <article className="relative">
      {movie.backdrop_path && (
        <div className="movie-backdrop">
          <img
            src={getPosterUrl(movie.backdrop_path, "w1280")}
            alt=""
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-b from-transparent to-primary"></div>
        </div>
      )}

      <div className="relative">
        <MovieHero
          movie={movie}
          from={from}
          hasTrailer={Boolean(trailer)}
          onWatchTrailer={() => setIsTrailerOpen(true)}
        />
        <MovieCast cast={movie.credits.cast} />
      </div>

      {isTrailerOpen && trailer && (
        <TrailerModal
          trailer={trailer}
          movieTitle={movie.title}
          onClose={() => setIsTrailerOpen(false)}
        />
      )}
    </article>
  );
};

export default MoviePage;
