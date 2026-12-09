import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { fetchMovieDetails, getPosterUrl } from "../api/tmdb";
import Spinner from "../components/Spinner";
import NotFoundPage from "./NotFoundPage";
import type { MovieDetails } from "../types/tmdb";

interface DetailsState {
  id: string;
  movie: MovieDetails | null;
  error: string | null;
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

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
  const [state, setState] = useState<DetailsState | null>(null);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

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

  const currentState = state !== null && state.id === id ? state : null;
  const movie = currentState?.movie ?? null;

  useEffect(() => {
    if (!movie) return;

    const previousTitle = document.title;
    document.title = `${movie.title} — Tracker Movies`;

    return () => {
      document.title = previousTitle;
    };
  }, [movie]);

  useEffect(() => {
    if (!isTrailerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsTrailerOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isTrailerOpen]);

  if (!isValidId) {
    return <NotFoundPage />;
  }

  if (currentState === null) {
    return (
      <div className="page-loader">
        <Spinner />
      </div>
    );
  }

  if (currentState.error) {
    return (
      <section className="page-state">
        <h1>Could not load the movie</h1>
        <p className="page-state__text">{currentState.error}</p>
        <div className="page-state__actions">
          <Link to={from} className="button button--primary">
            Back to movies
          </Link>
        </div>
      </section>
    );
  }

  if (!movie) {
    return (
      <section className="page-state">
        <p className="page-state__code">404</p>
        <h1>Movie not found</h1>
        <p className="page-state__text">TMDB has no movie with id {id}.</p>
        <div className="page-state__actions">
          <Link to={from} className="button button--primary">
            Back to movies
          </Link>
        </div>
      </section>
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
        <Link to={from} className="back-button">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-4"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
          Back to movies
        </Link>

        <div className="movie-layout">
          <img
            src={getPosterUrl(movie.poster_path)}
            width={500}
            height={750}
            alt={`Poster of ${movie.title}`}
            fetchPriority="high"
            className="movie-poster"
          />

          <div>
            <h1 className="movie-title">{movie.title}</h1>

            <div className="movie-meta">
              {movie.release_date && (
                <span>{movie.release_date.split("-")[0]}</span>
              )}
              {movie.runtime && (
                <>
                  <span aria-hidden="true">•</span>
                  <span>{movie.runtime} min</span>
                </>
              )}
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <img src="/star.svg" alt="" className="size-4" />
                {movie.vote_average ? movie.vote_average.toFixed(1) : "N/A"}
              </span>
            </div>

            {movie.genres.length > 0 && (
              <p className="mt-3 text-sm text-muted">
                {movie.genres.map((genre) => genre.name).join(" · ")}
              </p>
            )}

            {movie.tagline && (
              <p className="mt-6 italic text-light-100">“{movie.tagline}”</p>
            )}

            <section className="mt-8">
              <h2>Overview</h2>
              <p className="movie-overview">
                {movie.overview || "No overview yet."}
              </p>
            </section>

            {trailer && (
              <button
                type="button"
                onClick={() => setIsTrailerOpen(true)}
                className="button button--primary mt-6"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="size-4"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
                Watch trailer
              </button>
            )}
          </div>
        </div>

        {movie.credits.cast.length > 0 && (
          <section className="mt-12">
            <h2>Cast</h2>
            <ul className="cast-list">
              {movie.credits.cast.slice(0, 8).map((actor) => (
                <li key={actor.id} className="cast-card">
                  {actor.profile_path ? (
                    <img
                      src={getPosterUrl(actor.profile_path, "w185")}
                      width={56}
                      height={56}
                      alt={`Photo of ${actor.name}`}
                      loading="lazy"
                      decoding="async"
                      className="cast-card__avatar"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="cast-card__avatar--empty"
                    >
                      {getInitials(actor.name)}
                    </div>
                  )}
                  <div className="cast-card__info">
                    <p className="cast-card__name">{actor.name}</p>
                    <p className="cast-card__role">{actor.character}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {isTrailerOpen && trailer && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${movie.title} trailer`}
          className="trailer-modal"
          onClick={() => setIsTrailerOpen(false)}
        >
          <div
            className="trailer-modal__panel"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="trailer-modal__header">
              <p className="trailer-modal__title">{trailer.name}</p>
              <button
                type="button"
                autoFocus
                onClick={() => setIsTrailerOpen(false)}
                aria-label="Close trailer"
                className="trailer-modal__close"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="size-5"
                >
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </svg>
              </button>
            </div>

            <div className="trailer-modal__video">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
                title={`${movie.title} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </article>
  );
};

export default MoviePage;
