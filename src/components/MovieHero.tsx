import { Link } from "react-router";
import { getPosterUrl } from "../api/tmdb";
import type { MovieDetails } from "../types/tmdb";

interface MovieHeroProps {
  movie: MovieDetails;
  from: string;
  hasTrailer: boolean;
  onWatchTrailer: () => void;
}

function MovieHero({
  movie,
  from,
  hasTrailer,
  onWatchTrailer,
}: MovieHeroProps) {
  return (
    <>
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

          {hasTrailer && (
            <button
              type="button"
              onClick={onWatchTrailer}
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
    </>
  );
}

export default MovieHero;
