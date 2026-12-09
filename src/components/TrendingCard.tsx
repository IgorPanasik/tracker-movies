import { Link, useLocation } from "react-router";
import type { Movie } from "../types/tmdb";
import { getPosterUrl } from "../api/tmdb";

interface TrendingCardProps {
  movie: Movie;
  rank: number;
}

function TrendingCard({ movie, rank }: TrendingCardProps) {
  const { pathname, search } = useLocation();
  const rankLabel = String(rank);

  return (
    <li>
      <p aria-hidden="true">{rankLabel}</p>
      <Link
        to={`/movie/${movie.id}`}
        state={{ from: `${pathname}${search}` }}
        title={movie.title}
        aria-label={`${movie.title}, trending rank ${rank}`}
        className="trending-card"
      >
        <img
          src={getPosterUrl(movie.poster_path, "w342")}
          width={127}
          height={163}
          alt={`Poster of ${movie.title}`}
          loading="lazy"
          decoding="async"
        />
      </Link>
    </li>
  );
}

export default TrendingCard;
